// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ProofOfRepair is ERC721URIStorage, Ownable {
    uint256 private _tokenIds;

    struct RepairData {
        string deviceId;
        string category;
        string description;
        uint256 co2Saved;
        address technician;
        uint256 timestamp;
        string userId; // NUEVO: Guardamos el ID del usuario SQL
    }

    mapping(string => RepairData) private repairs;

    // NUEVO: Agregamos userId al evento
    event RepairRegistered(string indexed deviceId, string category, string description, uint256 co2Saved, address technician, uint256 timestamp, string userId);

    constructor() ERC721("Proof of Repair Passport", "PORP") Ownable(msg.sender) {}

    // NUEVO: La función ahora pide _userId
    function registerRepair(string memory _deviceId, string memory _category, string memory _description, uint256 _co2Saved, string memory _userId) public returns (uint256) {
        _tokenIds++;
        uint256 newItemId = _tokenIds;
        _safeMint(msg.sender, newItemId);

        repairs[_deviceId] = RepairData({
            deviceId: _deviceId,
            category: _category,
            description: _description,
            co2Saved: _co2Saved,
            technician: msg.sender,
            timestamp: block.timestamp,
            userId: _userId
        });

        emit RepairRegistered(_deviceId, _category, _description, _co2Saved, msg.sender, block.timestamp, _userId);
        return newItemId;
    }

    function getRepair(string memory _deviceId) public view returns (string memory, string memory, string memory, uint256, address, uint256) {
        RepairData memory repair = repairs[_deviceId];
        return (
            repair.deviceId, 
            repair.category, 
            repair.description, 
            repair.co2Saved, 
            repair.technician, 
            repair.timestamp
        );
    }
}