# 🛠️ Manual de Instalación y Despliegue: Proof of Repair (PoR)

> **Versión del Protocolo:** 1.2 (Arquitectura Híbrida)
> **Stack:** React + Node.js + PostgreSQL + MongoDB + Hardhat Blockchain

Este documento detalla los pasos para levantar el entorno de desarrollo local del sistema **Proof of Repair**, incluyendo la configuración de bases de datos duales (SQL/NoSQL) y la red blockchain local.

---

## 📋 1. Requisitos del Sistema

Antes de iniciar, asegúrate de tener instalado el siguiente software:

* **[Node.js](https://nodejs.org/)** (v16 o superior) - Entorno de ejecución.
* **[PostgreSQL](https://www.postgresql.org/)** - Base de datos relacional (Usuarios/Reparaciones).
* **[MongoDB Compass](https://www.mongodb.com/products/tools/compass)** - Base de datos documental (Historial de Ventas).
* **[Git](https://git-scm.com/)** - Control de versiones.
* **[MetaMask](https://metamask.io/)** - Billetera para el navegador (configurada en Localhost 8545).

---

## 🏛️ 2. Arquitectura del Sistema

El sistema utiliza una **Persistencia Políglota** con escritura dual para las ventas:

1.  **Frontend (Vite/React):** Envía la transacción.
2.  **Backend (Express):** Recibe la orden.
3.  **PostgreSQL:** Guarda la transacción financiera (Fuente de la verdad).
4.  **MongoDB:** Guarda una copia enriquecida (Snapshot) con datos del cliente para auditoría.
5.  **Blockchain:** Registra el hash de las reparaciones (Inmutabilidad).

---

## 🗄️ 3. Configuración de Bases de Datos

### A. PostgreSQL (SQL)
1.  Abre tu herramienta SQL preferida (PgAdmin, DBeaver, psql).
2.  Crea la base de datos:
    ```sql
    CREATE DATABASE por_marketplace;
    ```
3.  Ejecuta el script de inicialización (Tablas principales):
    ```sql
    -- Tabla de Usuarios
    CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        role VARCHAR(20) DEFAULT 'user'
    );

    -- Tabla de Órdenes (Marketplace)
    CREATE TABLE marketplace_orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product_name VARCHAR(255),
        price NUMERIC(10,2),
        image_url TEXT,
        purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Tabla de Reparaciones (Blockchain)
    CREATE TABLE repair_records (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        external_device_id VARCHAR(255),
        category VARCHAR(50),
        description TEXT,
        co2_saved_this_session NUMERIC(10,2),
        technician_address VARCHAR(255),
        blockchain_tx_hash VARCHAR(66),
        repair_date TIMESTAMP,
        user_id INTEGER
    );
    ```

### B. MongoDB (NoSQL)
1.  Abre **MongoDB Compass**.
2.  Conéctate a: `mongodb://127.0.0.1:27017`
3.  No necesitas crear colecciones manualmente. El backend creará la base `por_marketplace` y la colección `orders` automáticamente al registrar la primera venta.

---

## ⛓️ 4. Configuración de Blockchain (Hardhat)

Es crucial iniciar la blockchain antes que el backend.

1.  Abre una terminal y navega a la carpeta blockchain:
    ```bash
    cd blockchain
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Inicia el nodo local (Mantén esta terminal abierta):
    ```bash
    npx hardhat node
    ```
4.  En **otra terminal**, despliega el contrato inteligente:
    ```bash
    npx hardhat run scripts/deploy.js --network localhost
    ```
    > ⚠️ **IMPORTANTE:** Copia la dirección del contrato que aparece en la consola (Ej: `0x5FbDB...`). Deberás pegarla en `backend/index.js` si cambió.

---

## 🚀 5. Instalación del Backend (API Server)

1.  Navega a la carpeta del servidor:
    ```bash
    cd backend
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Crea un archivo `.env` en la raíz de `backend/` con tus credenciales:
    ```env
    PORT=3000
    DB_USER=postgres
    DB_PASSWORD=tu_contraseña_real
    DB_HOST=localhost
    DB_NAME=por_marketplace
    DB_PORT=5432
    ```
4.  Inicia el servidor:
    ```bash
    node index.js
    ```
    ✅ Deberías ver en la consola:
    * `🚀 Servidor backend activo en puerto 3000`
    * `🍃 MongoDB Conectado`
    * `📡 Escuchando Contrato en: 0x...`

---

## 🎨 6. Instalación del Frontend (Cliente)

1.  Abre una nueva terminal y ve a la carpeta frontend:
    ```bash
    cd frontend
    ```
2.  Instala las librerías:
    ```bash
    npm install
    ```
3.  Ejecuta el entorno de desarrollo:
    ```bash
    npm run dev
    ```
4.  Abre tu navegador en: [http://localhost:5173](http://localhost:5173)

---

## 🧪 7. Pruebas de Funcionamiento

### Prueba de Venta (Escritura Dual)
1.  Inicia sesión en la app web.
2.  Ve al **Marketplace**, añade un producto y compra.
3.  **Verificación:**
    * Revisa `marketplace_orders` en PostgreSQL (Verás ID y Precio).
    * Revisa `orders` en MongoDB Compass (Verás Nombre, Email y Precio).

### Prueba de Reparación (Blockchain)
1.  Entra como Técnico (Rol `tech`).
2.  Ve al **Terminal Técnico** y registra una reparación.
3.  **Verificación:**
    * La terminal del Backend mostrará: `⚡ ¡EVENTO CAPTURADO!`.
    * Se guardará el Hash en PostgreSQL.
    * Podrás descargar el **Certificado de Impacto PDF**.

---

## 🆘 Solución de Problemas Comunes

* **Error: "Connection refused (Mongo)"**: Asegúrate de que el servicio de MongoDB esté corriendo en tu sistema operativo.
* **Error: "Contract not found"**: Verifica que la dirección en `backend/index.js` coincida con la que te dio Hardhat al hacer deploy.
* **MetaMask error RPC**: Asegúrate de reiniciar la cuenta en MetaMask (Configuración > Avanzado > Reiniciar actividad) si reinicias el nodo de Hardhat, para resetear el "Nonce".

---
© 2026 Eco-Tech Solutions. Documentación Interna.