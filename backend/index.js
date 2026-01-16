const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const { ethers } = require('ethers');
require('dotenv').config();
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- TUS RUTAS ORIGINALES (SIN TOCAR NADA) ---

app.post('/api/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
      [name, email, password, role]
    );
    res.status(201).json({ message: "Registro exitoso", user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Error registrando usuario" });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length > 0) {
      const user = result.rows[0];
      if (user.password === password) {
        const { password, ...userSession } = user;
        res.json({ success: true, user: userSession });
      } else {
        res.status(401).json({ error: "Contraseña incorrecta" });
      }
    } else {
      res.status(404).json({ error: "Usuario no encontrado" });
    }
  } catch (err) {
    res.status(500).json({ error: "Error en login" });
  }
});

app.post('/api/market/buy', async (req, res) => {
  const { userId, productName, price, imageUrl } = req.body;
  if (!userId) return res.status(400).json({ error: "Se requiere ID de usuario" });
  try {
    const query = `INSERT INTO marketplace_orders (user_id, product_name, price, image_url) VALUES ($1, $2, $3, $4) RETURNING *`;
    const result = await pool.query(query, [userId, productName, price, imageUrl]);
    res.status(201).json({ success: true, order: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Error al guardar compra" });
  }
});

app.get('/api/market/orders/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const query = `SELECT * FROM marketplace_orders WHERE user_id = $1 ORDER BY purchase_date DESC`;
    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Error al cargar historial" });
  }
});

app.get('/api/verify/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const query = `SELECT * FROM repair_records WHERE external_device_id = $1 OR id::text = $1`;
    const result = await pool.query(query, [id]);
    if (result.rows.length > 0) res.json(result.rows[0]);
    else res.status(404).json({ error: "No encontrado" });
  } catch (err) {
    res.status(500).json({ error: "Error buscando certificado" });
  }
});

// RUTA QUE NECESITA TU DASHBOARD
app.get('/api/repairs/user/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
      const query = 'SELECT * FROM repair_records WHERE user_id = $1 ORDER BY repair_date DESC';
      const result = await pool.query(query, [userId]);
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Error cargando reparaciones" });
    }
});

// ======================================================
// --- 🧠 CEREBRO: SINCRONIZACIÓN CON LOGS DE DIAGNÓSTICO ---
// ======================================================

let lastProcessedBlock = 0;

const startBlockchainListener = async () => {
  try {
    console.log("🔌 Iniciando conexión con Hardhat...");
    
    // USAMOS LA URL DIRECTA PARA EVITAR FALLOS DE .ENV
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    
    // VERIFICAR DIRECCIÓN DEL CONTRATO (Debe ser la de tu deploy)  *IMPORTANTE VERIFICAR SIEMPRE LA DIRECCIÓN*
    const CONTRACT_ADDRESS = "0x5FC8d32690cc91D4c39d9d3abcBD16989F875707";
    const contractABI = require('./ProofOfRepair.json').abi;
    const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);

    // Antes: lastProcessedBlock = await provider.getBlockNumber();
    lastProcessedBlock = 0; 
    console.log(`🔗 Sincronización forzada: Buscando eventos desde el bloque 0`);
    console.log(`📡 Escuchando Contrato en: ${CONTRACT_ADDRESS}`);
    console.log(`🔗 Bloque inicial de escucha: ${lastProcessedBlock}`);

    setInterval(async () => {
      try {
        const currentBlock = await provider.getBlockNumber();
        
        // ESTE LOG TE DIRÁ SI EL BACKEND ESTÁ VIVO CADA 5 SEGUNDOS
        console.log(`[${new Date().toLocaleTimeString()}] Bloque actual: ${currentBlock} | Buscando desde: ${lastProcessedBlock + 1}`);

        if (currentBlock > lastProcessedBlock) {
          console.log(`🚀 ¡Bloque nuevo detectado! Escaneando eventos...`);
          
          const events = await contract.queryFilter("RepairRegistered", lastProcessedBlock + 1, currentBlock);
          
          if (events.length === 0) {
              console.log("❓ No se encontraron eventos en este bloque. ¿Es correcta la dirección del contrato?");
          }

          for (const event of events) {
            console.log(`⚡ ¡EVENTO CAPTURADO! Tx: ${event.transactionHash.substring(0,10)}...`);
            
            // MAPEO DE ARGUMENTOS (Solidity -> JS)
            const deviceId = event.args[0];   
            const category = event.args[1];   
            const description = event.args[2]; 
            const co2Saved = Number(event.args[3]);
            const technician = event.args[4];
            // Argumento 5 es timestamp, el 6 es el userId (NUEVO)
            const userId = event.args[6]; 
            const txHash = event.transactionHash;

            console.log(`📝 Insertando en SQL -> Usuario: ${userId}, Equipo: ${deviceId}`);

            const insertQuery = `
              INSERT INTO repair_records 
              (external_device_id, category, description, co2_saved_this_session, technician_address, blockchain_tx_hash, repair_date, user_id)
              VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
            `;

            await pool.query(insertQuery, [deviceId, category, description, co2Saved, technician, txHash, userId]);
            console.log(`✅ Registro guardado exitosamente en PostgreSQL.`);
          }
          lastProcessedBlock = currentBlock;
        }
      } catch (pollError) {
        console.error("⚠️ Error en el bucle de escucha:", pollError.message);
      }
    }, 5000); 

  } catch (error) {
    console.error("❌ Error FATAL al conectar con Blockchain:", error.message);
  }
};

startBlockchainListener();

app.listen(PORT, () => {
  console.log(`🚀 Servidor backend activo en puerto ${PORT}`);
});