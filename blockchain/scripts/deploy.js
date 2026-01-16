import hre from "hardhat";

async function main() {
  console.log("🚀 Iniciando despliegue...");

  // 1. Obtener el contrato compilado
  const ProofOfRepair = await hre.ethers.getContractFactory("ProofOfRepair");

  // 2. Desplegar el contrato
  const por = await ProofOfRepair.deploy();

  // 3. Esperar a que se confirme en la red
  await por.waitForDeployment();

  const address = await por.getAddress();

  console.log("✅ Contrato desplegado en:", address);
  console.log("⚠️  COPIA ESTA DIRECCIÓN Y ACTUALIZA TU FRONTEND (VerifyPublic.jsx y RepairForm.jsx)");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});