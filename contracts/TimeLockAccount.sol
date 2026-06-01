// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import { EntryPoint } from "@account-abstraction/contracts/core/EntryPoint.sol"; //just to force hardhat to compile
import { SimpleAccount } from "@account-abstraction/contracts/accounts/SimpleAccount.sol";
import { IEntryPoint } from "@account-abstraction/contracts/interfaces/IEntryPoint.sol"; 
import { PackedUserOperation } from "@account-abstraction/contracts/interfaces/PackedUserOperation.sol"; 

contract TimeLockAccount is SimpleAccount {
    uint256 public immutable unlockTime;

    constructor(IEntryPoint anEntryPoint, uint256 _unlockTime, address initialOwner)
        SimpleAccount(anEntryPoint)
    {
        unlockTime = _unlockTime;
        _initialize(initialOwner);
    }

    // Override validateUserOp to add time-lock check
    function _validateSignature(
        PackedUserOperation calldata userOp,
        bytes32 userOpHash
    ) internal override returns (uint256 validationData) {
        // Revert if before unlock time
        require(block.timestamp >= unlockTime, "Account locked: time not reached");

        // Let parent handle signature, nonce, and deposit logic
        return super._validateSignature(userOp, userOpHash);
    }
}