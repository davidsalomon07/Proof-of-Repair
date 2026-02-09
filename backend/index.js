const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const { ethers } = require('ethers');
const mongoose = require('mongoose'); // <--- 1. IMPORTAMOS MONGOOSE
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

// --- CONEXIÓN 1: POSTGRESQL (Principal) ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- CONEXIÓN 2: MONGODB (Espejo de Ventas) ---
// Usamos la IP directa para asegurar conexión local
const mongoURI = 'mongodb://127.0.0.1:27017/por_marketplace';

mongoose.connect(mongoURI)
  .then(() => console.log('🍃 MongoDB Conectado: Listo para registrar ventas.'))
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// Esquema para las Órdenes en Mongo
const OrderSchema = new mongoose.Schema({
  postgresId: Number, // Para saber qué ID tiene en SQL
  userId: String,
  userName: String,   // <--- NUEVO CAMPO
  userEmail: String,  // <--- NUEVO CAMPO
  productName: String,
  price: Number,
  imageUrl: String,
  purchaseDate: { type: Date, default: Date.now }
});

const MongoOrder = mongoose.model('Order', OrderSchema);

// ==========================================
// RUTAS
// ==========================================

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

// --- RUTA MODIFICADA: ESCRITURA DUAL (SQL + MONGO) ---
app.post('/api/market/buy', async (req, res) => {
  const { userId, userName, userEmail, productName, price, imageUrl } = req.body;
  
  if (!userId) return res.status(400).json({ error: "Se requiere ID de usuario" });
  
  try {
    // 1. Guardar en PostgreSQL (Nuestra fuente de verdad)
    const query = `INSERT INTO marketplace_orders (user_id, product_name, price, image_url) VALUES ($1, $2, $3, $4) RETURNING *`;
    const pgResult = await pool.query(query, [userId, productName, price, imageUrl]);
    const pgOrder = pgResult.rows[0];

    console.log(`✅ SQL: Orden #${pgOrder.id} guardada.`);

    // 2. Guardar copia en MongoDB (Auditoría)
    try {
      const newMongoOrder = new MongoOrder({
        postgresId: pgOrder.id, // Guardamos la referencia
        userId: userId.toString(),
        userName: userName || "Usuario Desconocido", // <--- GUARDAMOS EL NOMBRE
        userEmail: userEmail || "Sin Email",         // <--- GUARDAMOS EL EMAIL
        productName,
        price,
        imageUrl,
        purchaseDate: pgOrder.purchase_date
      });
      
      await newMongoOrder.save();
      console.log(`🍃 Mongo: Copia de orden guardada correctamente.`);
    } catch (mongoErr) {
      console.error("⚠️ Alerta: Se guardó en SQL pero falló Mongo:", mongoErr.message);
      // No detenemos el proceso, la venta es válida porque está en SQL
    }

    res.status(201).json({ success: true, order: pgOrder });

  } catch (err) {
    console.error("❌ Error en compra:", err);
    res.status(500).json({ error: "Error al guardar compra" });
  }
});

// El resto de rutas siguen leyendo de Postgres para mantener consistencia visual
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
// --- 🧠 BLOCKCHAIN LISTENER (SIN CAMBIOS) ---
// ======================================================

let lastProcessedBlock = 0;

const startBlockchainListener = async () => {
  try {
    console.log("🔌 Iniciando conexión con Hardhat...");
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    
    let contractABI;
    try {
        contractABI = require('./ProofOfRepair.json').abi;
    } catch (e) {
        console.error("❌ Error: No se encuentra ProofOfRepair.json.");
        return;
    }

    const contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, provider);
    lastProcessedBlock = 0; 
    console.log(`📡 Escuchando Contrato en: ${CONTRACT_ADDRESS}`);

    setInterval(async () => {
      try {
        const currentBlock = await provider.getBlockNumber();
        if (currentBlock > lastProcessedBlock) {
          console.log(`🚀 Bloque ${currentBlock} detectado...`);
          const events = await contract.queryFilter("RepairRegistered", lastProcessedBlock + 1, currentBlock);
          
          for (const event of events) {
            console.log(`⚡ Evento capturado: ${event.transactionHash.substring(0,10)}...`);
            const deviceId = event.args[0];   
            const category = event.args[1];   
            const description = event.args[2]; 
            const co2Saved = Number(event.args[3]);
            const technician = event.args[4];
            const userId = event.args[6]; 
            const txHash = event.transactionHash;

            const insertQuery = `
              INSERT INTO repair_records 
              (external_device_id, category, description, co2_saved_this_session, technician_address, blockchain_tx_hash, repair_date, user_id)
              VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
            `;

            try {
                await pool.query(insertQuery, [deviceId, category, description, co2Saved, technician, txHash, userId]);
                console.log(`✅ SQL: Registro de reparación guardado.`);
            } catch (dbError) {
                console.error("❌ Error guardando reparación:", dbError.message);
            }
          }
          lastProcessedBlock = currentBlock;
        }
      } catch (pollError) {
        // Silencioso para no ensuciar la consola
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