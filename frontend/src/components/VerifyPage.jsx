import React, { useState, useEffect } from 'react'; // AÑADIDO useEffect y useState
import { useParams } from 'react-router-dom';
import { ethers } from 'ethers'; // 1. IMPORTAMOS ETHERS
import { ShieldCheck, Calendar, HardDrive, User, CheckCircle, Zap, ExternalLink, Loader2 } from 'lucide-react';
import ProofOfRepairABI from '../contracts/ProofOfRepair.json'; // 2. IMPORTAMOS EL ABI

const VerifyPage = () => {
  const { id } = useParams();
  
  // --- NUEVOS ESTADOS PARA DATOS REALES ---
  const [deviceData, setDeviceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const CONTRACT_ADDRESS = "0xD56761945bbf3A9c2F0B8255D18025C58FDc3Ad7";

  // --- LÓGICA DE CONSULTA A LA BLOCKCHAIN ---
  useEffect(() => {
    const fetchBlockchainData = async () => {
      try {
        setLoading(true);
        // Usamos un proveedor público (RPC) para que cualquiera pueda verificar sin tener MetaMask
        const provider = new ethers.JsonRpcProvider("https://rpc-amoy.polygon.technology");
        const contract = new ethers.Contract(CONTRACT_ADDRESS, ProofOfRepairABI.abi, provider);

        // Llamamos a getRepair en tu contrato
        const data = await contract.getRepair(id || "POR-9928-X2");

        if (data[0] === "") { // Si el deviceId vuelve vacío
          setError(true);
        } else {
          setDeviceData({
            id: data[0],
            model: data[1], // category en el contrato
            owner: data[4], // address del técnico
            status: "ORIGINAL VERIFICADO",
            repairDate: new Date(Number(data[5]) * 1000).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
            technician: `Nodo Autorizado: ${data[4].substring(0,6)}...`,
            blockchainHash: "Verificado en Bloque",
            co2Saved: data[3].toString() + " KG",
            description: data[2]
          });
        }
      } catch (err) {
        console.error("Error consultando blockchain:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBlockchainData();
  }, [id]);

  // Pantalla de carga
  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Loader2 className="animate-spin text-[#01c38e]" size={48} />
    </div>
  );

  // Pantalla de error (ID no encontrado)
  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-center">
      <div>
        <h2 className="text-2xl font-black text-gray-400 uppercase">Certificado No Encontrado</h2>
        <p className="text-gray-500">El ID {id} no existe en la red Polygon Amoy.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100">
        
        {/* CABECERA DE ESTADO */}
        <div className="bg-[#01c38e] p-10 text-white text-center">
          <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-black tracking-tighter uppercase mb-2">Certificado de Autenticidad</h1>
          <p className="text-sm font-bold opacity-80 tracking-widest uppercase">Protocolo Proof of Repair</p>
        </div>

        {/* DETALLES DEL ACTIVO */}
        <div className="p-10 space-y-8">
          
          <div className="flex justify-between items-center border-b border-gray-100 pb-6">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">ID DEL ACTIVO</p>
              <p className="font-mono font-bold text-lg text-gray-900">{deviceData.id}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">ESTADO</p>
              <span className="bg-[#01c38e]/10 text-[#01c38e] px-4 py-1 rounded-full font-black text-xs">
                {deviceData.status}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-2xl text-[#01c38e]">
                <HardDrive size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Modelo / Categoría</p>
                <p className="font-bold text-gray-900">{deviceData.model}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-2xl text-[#01c38e]">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Registro en Blockchain</p>
                <p className="font-bold text-gray-900">{deviceData.repairDate}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-gray-50 rounded-2xl text-[#01c38e]">
                <User size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Técnico Emisor</p>
                <p className="font-bold text-[10px] text-gray-900 break-all">{deviceData.owner}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-[#01c38e] rounded-2xl text-white">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Impacto Ambiental</p>
                <p className="font-bold text-[#01c38e]">+{deviceData.co2Saved} Ahorrado</p>
              </div>
            </div>
          </div>

          {/* DETALLE TÉCNICO AÑADIDO */}
          <div className="p-4 bg-gray-50 rounded-2xl">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 italic">Notas de Reparación</p>
            <p className="text-sm text-gray-700">{deviceData.description}</p>
          </div>

          {/* PRUEBA BLOCKCHAIN */}
          <div className="mt-10 p-6 bg-black rounded-[30px] text-white overflow-hidden relative">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[#01c38e] rounded-full animate-pulse"></div>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">Smart Contract Verificado</p>
              </div>
              <p className="text-[10px] font-mono break-all text-gray-300 opacity-80 leading-relaxed mb-6">
                CONTRACT: {CONTRACT_ADDRESS}
              </p>
              <a 
                href={`https://amoy.polygonscan.com/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[#01c38e] font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors"
              >
                Auditar Contrato en Explorer <ExternalLink size={12} />
              </a>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#01c38e]/10 rounded-full blur-3xl"></div>
          </div>
        </div>

        <div className="p-8 text-center bg-gray-50 border-t border-gray-100">
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center justify-center gap-2">
            <CheckCircle size={12} /> Datos inmutables protegidos por Polygon Network
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyPage;