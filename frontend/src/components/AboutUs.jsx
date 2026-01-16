import React from 'react';
import { Target, Users, Lightbulb, ShieldCheck, Globe, Cpu, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-white text-black py-20 px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        {/* BOTÓN VOLVER */}
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#01c38e] font-bold text-[10px] uppercase tracking-widest mb-16 transition-colors">
          <ArrowLeft size={14} /> Volver al inicio
        </Link>

        {/* CABECERA: OBJETIVO */}
        <div className="mb-32">
          <span className="bg-[#01c38e]/10 text-[#01c38e] px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.3em] mb-8 inline-block">
            Nuestra Misión
          </span>
          <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase italic leading-[0.85] mb-12">
            EL NUEVO <br /> 
            <span className="text-[#01c38e]">ESTÁNDAR</span> <br /> 
            TECNOLÓGICO
          </h1>
          <p className="max-w-3xl text-2xl font-medium text-gray-500 leading-relaxed italic">
            "Innovar y crear un nuevo estándar en el mercado tecnológico de segunda mano, transformando la reparación en un activo de confianza inmutable."
          </p>
        </div>

        {/* VALORES */}
        <div className="grid md:grid-cols-3 gap-12 mb-32">
          <div className="p-10 bg-gray-50 rounded-[50px] border border-gray-100">
            <ShieldCheck className="text-[#01c38e] mb-6" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Trazabilidad</h3>
            <p className="text-gray-500 font-medium">Certificamos el origen y estado de cada pieza mediante protocolos digitales únicos.</p>
          </div>
          <div className="p-10 bg-black rounded-[50px] text-white">
            <Globe className="text-[#01c38e] mb-6" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Impacto</h3>
            <p className="text-gray-400 font-medium">Cada reparación es un ahorro directo de CO2 cuantificable y real para el planeta.</p>
          </div>
          <div className="p-10 bg-gray-50 rounded-[50px] border border-gray-100">
            <Cpu className="text-[#01c38e] mb-6" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Calidad</h3>
            <p className="text-gray-500 font-medium">Elevamos el estándar técnico del hardware recuperado a nivel profesional.</p>
          </div>
        </div>

        {/* EQUIPO */}
        <div>
          <h2 className="text-4xl font-black uppercase italic mb-12 flex items-center gap-4">
            <Users className="text-[#01c38e]" size={32} /> El Equipo PoR
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Integrante 1", role: "Project Lead" },
              { name: "Integrante 2", role: "Backend Architect" },
              { name: "Integrante 3", role: "UI/UX Specialist" }
            ].map((m, i) => (
              <div key={i} className="p-8 rounded-[40px] border border-gray-100 hover:border-[#01c38e] transition-all">
                <div className="w-12 h-12 bg-gray-100 rounded-xl mb-6"></div>
                <h4 className="font-black text-xl uppercase italic">{m.name}</h4>
                <p className="text-[#01c38e] font-black text-[10px] uppercase tracking-widest">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;