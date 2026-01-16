import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ethers } from 'ethers'; 
import { ShieldCheck, Search, Calendar, HardDrive, Leaf, UserCheck, Award, X, Loader2 } from 'lucide-react';
import ProofOfRepairABI from '../contracts/ProofOfRepair.json'; 

const VerifyPublic = () => {
  const { id } = useParams();
  const [searchId, setSearchId] = useState(id || '');
  const [repairData, setRepairData] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  // DIRECCIÓN DEL CONTRATO
  const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // MAPA DE ESTIMACIONES (Respaldo inteligente)
  const CO2_ESTIMATES = {
    'Smartphone': 60,
    'Laptop': 300,
    'Tablet': 120,
    'Console': 90,
    'Monitor': 150,
    'HARDWARE': 60,
    'Other': 50
  };

  useEffect(() => {
    if (id) {
      performVerification(id);
    }
  }, [id]);

  const performVerification = async (code) => {
    if (!code) return;
    
    setLoading(true);
    setError(false);
    setRepairData(null); 
    
    try {
      // Proveedor local (Hardhat)
      const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ProofOfRepairABI.abi, provider);

      console.log(`🔎 Auditando ID en Blockchain: ${code}`);
      
      // Obtenemos los datos crudos
      const data = await contract.getRepair(code);
      console.log("📦 Respuesta Blockchain:", data); 

      // === 🛑 FILTRO DE SEGURIDAD ESTRICTO (CANDADO) ===
      
      const returnedId = data[0];        // ID que devuelve el contrato
      const technicianAddress = data[4]; // Dirección del técnico
      const timestamp = Number(data[5]); // Fecha de registro

      const zeroAddress = "0x0000000000000000000000000000000000000000";

      // 1. REGLA DE ORO: COINCIDENCIA EXACTA
      // Si la blockchain devuelve vacío "" y tú buscaste "HOLA", esto lo detiene.
      if (returnedId !== code) {
        throw new Error("ID_MISMATCH"); // El ID devuelto no coincide con el buscado
      }

      // 2. Si el ID devuelto está vacío (Redundancia de seguridad)
      if (!returnedId || returnedId === "") {
        throw new Error("ID_VACIO");
      }

      // 3. Si el técnico es la dirección 0x0 (registro inexistente)
      if (technicianAddress === zeroAddress) {
        throw new Error("DIRECCION_ZERO");
      }
      
      // 4. Si la fecha es 0 (1 de Enero de 1970)
      if (timestamp === 0) {
        throw new Error("FECHA_INVALIDA");
      }
      // ==================================================

      // Si pasamos los filtros, procesamos los datos
      const deviceCategory = data[1] || "Dispositivo"; 
      const blockchainCO2 = Number(data[3]); 
      
      // Lógica de respaldo para CO2
      const displayCO2 = blockchainCO2 > 0 
        ? blockchainCO2 
        : (CO2_ESTIMATES[deviceCategory] || 60);

      setRepairData({
        id: returnedId, // Usamos el ID verificado
        date: new Date(timestamp * 1000).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
        device: deviceCategory, 
        technician: `Nodo: ${technicianAddress.substring(0,8)}...`,
        impact: `${displayCO2}kg CO2 Ahorrados`,
        status: "Certificado Verificado"
      });
      setError(false);

    } catch (err) {
      console.warn("❌ Validación rechazada:", err.message);
      setError(true);
      setRepairData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    performVerification(searchId);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col items-center py-20 px-6">
      <div className="max-w-3xl w-full text-center">
        
        {/* ENCABEZADO */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 bg-[#01c38e]/10 text-[#01c38e] px-4 py-2 rounded-full mb-6">
            <ShieldCheck size={16} />
            <span className="font-black text-[10px] uppercase tracking-widest">Protocolo de Validación Pública</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic mb-4">
            Verifica tu <span className="text-[#01c38e]">Reparación</span>
          </h1>
          <p className="text-gray-500 font-bold text-sm">Validación de activos mediante identificador único de protocolo.</p>
        </div>

        {/* BUSCADOR */}
        <form onSubmit={handleVerify} className="relative mb-16">
          <input 
            type="text" 
            placeholder="Introduce el ID del certificado"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className={`w-full bg-white border-2 rounded-[30px] px-8 py-6 text-xl font-black uppercase tracking-widest outline-none transition-all shadow-xl shadow-black/5 ${error ? 'border-red-500 text-red-500' : 'border-gray-100 focus:border-[#01c38e]'}`}
          />
          <button 
            type="submit" 
            disabled={loading}
            className="absolute right-3 top-3 bottom-3 bg-black text-white px-8 rounded-[22px] font-black text-[10px] uppercase tracking-widest hover:bg-[#01c38e] hover:text-black transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : "Validar"} <Search size={16} />
          </button>
        </form>

        {/* RESULTADO (CERTIFICADO) */}
        {repairData && (
          <div className="bg-white border border-gray-100 rounded-[40px] overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-black p-8 text-white flex justify-between items-center">
              <div className="text-left">
                <p className="text-[10px] font-black text-[#01c38e] uppercase tracking-[0.3em] mb-1">Certificado Oficial</p>
                <h3 className="text-2xl font-black tracking-tighter uppercase italic">{repairData.id}</h3>
              </div>
              <div className="flex flex-col items-end">
                <Award size={40} className="text-[#01c38e]" />
                <span className="text-[8px] font-bold text-[#01c38e] mt-2">AUTÉNTICO</span>
              </div>
            </div>
            
            <div className="p-10 grid md:grid-cols-2 gap-8 text-left">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-50 p-3 rounded-2xl text-gray-400"><Calendar size={20} /></div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Fecha de Registro</p>
                    <p className="font-bold text-sm uppercase">{repairData.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-gray-50 p-3 rounded-2xl text-gray-400"><HardDrive size={20} /></div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Dispositivo</p>
                    <p className="font-bold text-sm uppercase">{repairData.device}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-50 p-3 rounded-2xl text-gray-400"><UserCheck size={20} /></div>
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Técnico Asignado</p>
                    <p className="font-bold text-[10px] uppercase break-all">{repairData.technician}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[#01c38e]">
                  <div className="bg-[#01c38e]/10 p-3 rounded-2xl"><Leaf size={20} /></div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest">Impacto Positivo</p>
                    <p className="font-bold text-sm uppercase">{repairData.impact}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-6 border-t border-gray-100 flex justify-between items-center">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                Protocolo v1.0 • Verificación Descentralizada Amoy
              </p>
              <div className="flex gap-2">
                 <div className="w-2 h-2 bg-[#01c38e] rounded-full animate-pulse"></div>
                 <span className="text-[8px] font-black text-gray-400 uppercase">Red Activa</span>
              </div>
            </div>
          </div>
        )}

        {/* MENSAJE DE ERROR (ROJO) */}
        {error && (
          <div className="bg-red-50 text-red-500 p-6 rounded-3xl border border-red-100 inline-block animate-in fade-in slide-in-from-top-2">
            <p className="font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
              <X size={14} /> ID NO ENCONTRADO EN LA RED
            </p>
            <p className="text-[10px] mt-2 text-red-400">El identificador introducido no corresponde a ningún certificado emitido en la Blockchain.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyPublic;