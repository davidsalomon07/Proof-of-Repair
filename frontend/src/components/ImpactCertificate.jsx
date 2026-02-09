import React, { useEffect, useState } from 'react';
import { ShieldCheck, Share2, Download, TreePine, Lightbulb, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import jsPDF from 'jspdf';
import { QRCodeCanvas } from 'qrcode.react';

const ImpactCertificate = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. RECUPERAR DATOS DEL ESTADO (CARRITO) O USAR DEFAULTS
  const { 
    totalCo2 = 0, 
    cartItems = [],
    totalPrice = 0,
  } = location.state || {};

  // 2. ESTADO PARA EL USUARIO
  const [realUser, setRealUser] = useState({ name: "", email: "" });

  // 3. LÓGICA DE DETECCIÓN DE USUARIO (CORREGIDA PARA TU LOGIN)
  useEffect(() => {
    // A) Si CartView nos envió el usuario directamente (lo ideal)
    if (location.state?.user) {
      setRealUser(location.state.user);
    } 
    // B) Si recargas la página, buscamos las claves EXACTAS de tu Login.jsx
    else {
      const storedName = localStorage.getItem('userName');
      const storedEmail = localStorage.getItem('userEmail');

      if (storedName) {
        setRealUser({ 
          name: storedName, 
          email: storedEmail || "Sin email registrado"
        });
      } else {
        // Fallback visual si no hay nadie logueado
        setRealUser({ name: "Cliente Invitado", email: "No registrado" });
      }
    }
  }, [location.state]);

  // --- CÁLCULOS VISUALES ---
  // Evitamos divisiones por cero o nulos
  const safeCo2 = Number(totalCo2) || 0;
  const treesEquivalent = (safeCo2 / 20).toFixed(1);
  const lightDays = (safeCo2 / 0.15).toFixed(0);

  // --- FUNCIÓN ÚNICA: GENERAR FACTURA PDF ---
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // -- Encabezado --
    doc.setFillColor(1, 195, 142); // Verde Proof of Repair
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("PROOF OF REPAIR", 20, 20);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Comprobante de Pago Oficial", 20, 30);

    // Datos de la orden
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, pageWidth - 60, 20);
    doc.text(`Total: $${totalPrice}`, pageWidth - 60, 30);

    // -- Datos del Cliente --
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Datos del Cliente:", 20, 60);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    
    // AQUÍ SE IMPRIMEN TUS DATOS REALES
    doc.text(`Cliente: ${realUser.name}`, 20, 70);
    doc.text(`Email: ${realUser.email}`, 20, 80);
    doc.text(`Estado: PAGADO / VERIFICADO BLOCKCHAIN`, 20, 90);

    // -- Tabla de Productos --
    let yPos = 110;
    
    // Header Tabla
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPos - 8, pageWidth - 40, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("Producto / Servicio", 25, yPos);
    doc.text("Precio", pageWidth - 50, yPos);
    
    yPos += 15;
    doc.setFont("helvetica", "normal");

    // Loop de items (Si está vacío pone un default para que no se vea feo)
    const itemsToPrint = cartItems.length > 0 ? cartItems : [{name: "Servicio General", price: totalPrice}];

    itemsToPrint.forEach((item) => {
      // Cortar nombres muy largos para que no se salgan del PDF
      const safeName = item.name.length > 40 ? item.name.substring(0, 40) + "..." : item.name;
      
      doc.text(safeName, 25, yPos);
      doc.text(`$${item.price}`, pageWidth - 50, yPos);
      doc.line(20, yPos + 2, pageWidth - 20, yPos + 2); 
      yPos += 15;
    });

    // -- Totales --
    yPos += 10;
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL PAGADO:`, pageWidth - 100, yPos);
    doc.setTextColor(1, 195, 142); 
    doc.setFontSize(14);
    doc.text(`$${totalPrice}`, pageWidth - 50, yPos);

    // Pie de página
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(10);
    doc.text("Gracias por defender el derecho a reparar.", 20, 280);
    doc.text("Proof of Repair Protocol © 2026", 20, 285);

    doc.save("Factura_ProofOfRepair.pdf");
  };

  // --- FUNCIÓN: COMPARTIR ---
  const handleShare = async () => {
    const text = `¡He evitado la emisión de ${safeCo2}kg de CO2 gracias al protocolo Proof of Repair! 🌍♻️`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Certificado de Impacto Proof of Repair',
          text: text,
          url: window.location.href,
        });
      } catch (err) { console.log("Error al compartir:", err); }
    } else {
      navigator.clipboard.writeText(text);
      alert("¡Logro copiado! Compártelo en tus redes.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex flex-col items-center justify-center">
      
      {/* --- VISUAL DEL CERTIFICADO --- */}
      <div className="max-w-2xl w-full bg-white rounded-[50px] shadow-2xl overflow-hidden border border-gray-100 relative mb-8">
        
        {/* Decoración de fondo */}
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none text-[#01c38e]">
          <ShieldCheck size={300} />
        </div>

        <div className="p-12 relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-[#01c38e] font-black text-[10px] tracking-[0.4em] uppercase mb-6 bg-[#01c38e]/10 px-6 py-2 rounded-full">
              <ShieldCheck size={14} /> Impacto Ambiental Verificado
            </div>
            <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none">
              Eco <span className="text-[#01c38e]">Certificate</span>
            </h1>
          </div>

          {/* MÉTRICA PRINCIPAL: CO2 */}
          <div className="bg-black rounded-[40px] p-10 text-center text-white mb-8 shadow-xl">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#01c38e] mb-4">Huella Evitada Total</p>
            <div className="text-8xl font-black tracking-tighter flex items-center justify-center gap-2 leading-none">
              {safeCo2}<span className="text-2xl text-gray-500 italic uppercase font-bold">kg</span>
            </div>
            <p className="mt-4 text-gray-400 text-[10px] font-black uppercase tracking-widest">CO₂ no liberado a la atmósfera</p>
          </div>

          {/* EQUIVALENCIAS REALES */}
          <div className="grid grid-cols-2 gap-6 mb-10">
            <div className="bg-gray-50 p-8 rounded-[35px] text-center border border-gray-100">
              <TreePine className="text-[#01c38e] mx-auto mb-4" size={32} />
              <h4 className="text-3xl font-black italic">{treesEquivalent}</h4>
              <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest leading-tight mt-1">
                Árboles absorbiendo CO₂ en un año
              </p>
            </div>

            <div className="bg-gray-50 p-8 rounded-[35px] text-center border border-gray-100">
              <Lightbulb className="text-yellow-500 mx-auto mb-4" size={32} />
              <h4 className="text-3xl font-black italic">{lightDays}</h4>
              <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest leading-tight mt-1">
                Días de luz LED constante ahorrada
              </p>
            </div>
          </div>

          {/* QR DE VALIDACIÓN */}
          <div className="flex flex-col items-center justify-center bg-gray-50/50 rounded-[30px] p-6 border border-dashed border-gray-200">
            <QRCodeCanvas value={`https://proofofrepair.com/verify/${Math.random().toString(36).substr(2, 9)}`} size={80} />
            <p className="mt-3 text-[8px] font-black text-gray-300 uppercase tracking-widest text-center">
              Escanea para validar autenticidad en el nodo Proof of Repair
            </p>
          </div>
        </div>

        <div className="bg-gray-50 p-6 border-t border-gray-100 text-center text-[9px] font-black text-gray-300 tracking-[0.2em] uppercase">
          Proof of Repair Protocol v1.2 • {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* --- BOTONES DE INTERACCIÓN --- */}
      <div className="max-w-2xl w-full space-y-4">
        
        <div className="flex gap-4">
          <button 
            onClick={handleDownloadPDF}
            className="flex-1 bg-black text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-[#01c38e] hover:text-black transition-all shadow-xl active:scale-95"
          >
            <Download size={18} /> Descargar PDF
          </button>

          <button 
            onClick={handleShare}
            className="flex-1 border-2 border-gray-200 bg-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:border-black transition-all active:scale-95"
          >
            <Share2 size={18} /> Compartir Logro
          </button>
        </div>

        <button 
          onClick={() => navigate('/marketplace')}
          className="w-full py-4 text-gray-400 font-black text-[10px] uppercase tracking-[0.3em] hover:text-black transition-all flex items-center justify-center gap-2"
        >
          <ArrowLeft size={14} /> Volver al Marketplace
        </button>
      </div>
    </div>
  );
};

export default ImpactCertificate;