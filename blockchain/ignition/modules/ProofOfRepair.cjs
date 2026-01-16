const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("ProofOfRepairModule", (m) => {
  // Asegúrate de que el nombre "ProofOfRepair" coincida exactamente 
  // con el nombre de tu contrato en el archivo .sol
  const proofOfRepair = m.contract("ProofOfRepair");

  return { proofOfRepair };
});