import React from 'react';
import { Users, ShieldCheck, Globe, Cpu, ArrowLeft, Github, Linkedin, Code2, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

// Fíjate que al final dice .jpeg
import davidPic from "../assets/team/david.jpeg";
import stefanoPic from "../assets/team/stefano.jpeg";
import santiagoPic from "../assets/team/santiago.jpeg";

const AboutUs = () => {
const team = [
  {
    name: "David Salomón",
    role: "Backend & Blockchain Architect",
    desc: "Arquitecto total del sistema. Desarrolló la lógica de los Smart Contracts en Solidity, la gestión de persistencia en PostgreSQL y la arquitectura del servidor en Node.js, logrando la integración técnica completa entre la Blockchain y la Web.",
    image: davidPic, // ✅ Sin comillas para usar la imagen importada
    links: { github: "#", linkedin: "#" }
  },
  {
    name: "Stéfano Espinosa",
    role: "Frontend Lead & UI Specialist",
    desc: "Responsable de la interfaz de usuario y la estética visual. Implementó el diseño 'High-Tech' utilizando Tailwind CSS y React, asegurando que la visualización de datos complejos sea fluida e intuitiva para el usuario final.",
    image: stefanoPic, // ✅ Sin comillas
    links: { github: "#", linkedin: "#" }
  },
  {
    name: "Santiago Cedeño",
    role: "UX Strategy & Product Design",
    desc: "Especialista en experiencia de usuario y flujo de producto. Diseñó los procesos de interacción del Marketplace y el Dashboard, asegurando que el propósito de sostenibilidad y trazabilidad se comunique con claridad en cada sección.",
    image: santiagoPic, // ✅ Sin comillas
    links: { github: "#", linkedin: "#" }
  }
];

  return (
    <div className="min-h-screen bg-white text-black py-20 px-8 lg:px-16 animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto">
        {/* BOTÓN VOLVER */}
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#01c38e] font-black text-[10px] uppercase tracking-widest mb-16 transition-all hover:-translate-x-2">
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
          <div className="flex flex-col md:flex-row gap-12 items-start">
            <p className="max-w-3xl text-2xl font-medium text-gray-500 leading-relaxed italic border-l-4 border-[#01c38e] pl-8">
              "Innovar y crear un nuevo estándar en el mercado tecnológico de segunda mano, transformando la reparación en un activo de confianza inmutable."
            </p>
            <div className="bg-black text-white p-8 rounded-[40px] md:rotate-3 shadow-2xl">
              <Database className="text-[#01c38e] mb-4" size={32} />
              <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">
                Full-Stack Architecture <br /> Solidity + PostgreSQL + Express
              </p>
            </div>
          </div>
        </div>

        {/* VALORES */}
        <div className="grid md:grid-cols-3 gap-12 mb-40">
          <div className="p-10 bg-gray-50 rounded-[50px] border border-gray-100 hover:shadow-xl transition-all group">
            <ShieldCheck className="text-[#01c38e] mb-6 group-hover:scale-110 transition-transform" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Trazabilidad</h3>
            <p className="text-gray-500 font-medium">Certificamos el origen y estado de cada pieza mediante protocolos digitales únicos e inmutables.</p>
          </div>
          <div className="p-10 bg-black rounded-[50px] text-white shadow-2xl shadow-black/20 group">
            <Globe className="text-[#01c38e] mb-6 group-hover:animate-pulse" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Impacto</h3>
            <p className="text-gray-400 font-medium">Cada reparación es un ahorro directo de CO2 cuantificable y real para el planeta.</p>
          </div>
          <div className="p-10 bg-gray-50 rounded-[50px] border border-gray-100 hover:shadow-xl transition-all group">
            <Cpu className="text-[#01c38e] mb-6 group-hover:scale-110 transition-transform" size={40} />
            <h3 className="font-black text-2xl uppercase italic mb-4">Calidad</h3>
            <p className="text-gray-400 font-medium">Elevamos el estándar técnico del hardware recuperado a nivel de certificación profesional.</p>
          </div>
        </div>

        {/* EQUIPO */}
        <div>
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
            <div>
              <h2 className="text-5xl font-black uppercase italic tracking-tighter flex items-center gap-4">
                <Users className="text-[#01c38e]" size={40} /> EL EQUIPO <span className="text-[#01c38e]">PoR</span>
              </h2>
              <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Desarrolladores del protocolo de reparación</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {team.map((member, i) => (
              <div key={i} className="group relative">
                <div className="absolute inset-0 bg-[#01c38e] rounded-[50px] translate-y-4 translate-x-4 -z-10 opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                <div className="bg-white p-10 rounded-[50px] border border-gray-100 group-hover:border-black transition-all h-full flex flex-col">
                  
                  <div className="mb-8 relative w-24 h-24">
                    <div className="absolute inset-0 bg-[#01c38e] rounded-3xl rotate-6 group-hover:rotate-12 transition-transform"></div>
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="relative z-10 w-24 h-24 bg-gray-200 rounded-3xl object-cover grayscale group-hover:grayscale-0 transition-all"
                    />
                  </div>

                  <h4 className="font-black text-2xl uppercase italic leading-none mb-2">{member.name}</h4>
                  <p className="text-[#01c38e] font-black text-[10px] uppercase tracking-widest mb-6 bg-[#01c38e]/10 w-fit px-3 py-1 rounded-full">
                    {member.role}
                  </p>
                  <p className="text-gray-500 font-medium text-sm leading-relaxed mb-8 flex-grow">
                    {member.desc}
                  </p>

                  <div className="flex gap-4">
                    <a href={member.links.github} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-black hover:bg-gray-100 transition-all">
                      <Github size={18} />
                    </a>
                    <a href={member.links.linkedin} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-[#01c38e] hover:bg-[#01c38e]/10 transition-all">
                      <Linkedin size={18} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-40 pt-20 border-t border-gray-100 text-center text-gray-300 font-black text-[10px] uppercase tracking-[0.5em]">
          Protocolo de Reparación © 2026
        </div>
      </div>
    </div>
  );
};

export default AboutUs;