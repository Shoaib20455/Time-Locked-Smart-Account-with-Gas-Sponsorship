// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@account-abstraction/contracts/core/BasePaymaster.sol";
import "@account-abstraction/contracts/interfaces/PackedUserOperation.sol";
import "./TimeLockAccountFactory.sol";
import "./TimeLockAccount.sol";

contract TimeLockPaymaster is BasePaymaster {
    TimeLockAccountFactory public factory;
    
    constructor(IEntryPoint _entryPoint, TimeLockAccountFactory _factory) 
        BasePaymaster(_entryPoint) 
    {
        factory = _factory;
    }
    
    function _validatePaymasterUserOp(
        PackedUserOperation calldata userOp,
        bytes32 userOpHash,
        uint256 maxCost
    ) internal virtual override returns (bytes memory context, uint256 validationData) {
        
        // Case 1: Account creation via factory
        if (userOp.initCode.length > 0) {
            address factoryAddress = address(bytes20(userOp.initCode[0:20]));
            require(factoryAddress == address(factory), "Paymaster: Only supports our factory");
            
            return _sponsorOperation(userOp.sender);
        }
        
        // Case 2: Already unlocked accounts
        try TimeLockAccount(payable(userOp.sender)).unlockTime() returns (uint256 unlockTime) {
            require(block.timestamp >= unlockTime, "Paymaster: Account still locked");
            return _sponsorOperation(userOp.sender);
        } catch {
            revert("Paymaster: Not a TimeLockAccount");
        }
    }
    
    function _sponsorOperation(address sender) internal pure returns (bytes memory, uint256) {
        // Return 0 for validation data (no paymaster-specific restrictions)
        // The time lock check is already done in _validatePaymasterUserOp
        return (abi.encode(sender), 0);
    }
    
    function _postOp(
        PostOpMode mode,
        bytes calldata context,
        uint256 actualGasCost,
        uint256 actualUserOpFeePerGas
    ) internal virtual override {
        // If subclass returns a non-empty context from validatePaymasterUserOp,
        // it must implement this method
        (mode, context, actualGasCost, actualUserOpFeePerGas); // unused params
        
        // Track gas costs for sponsored operations
        address sender = abi.decode(context, (address));
        emit UserOperationSponsored(sender, actualGasCost);
    }
    
    event UserOperationSponsored(address indexed sender, uint256 actualGasCost);
    
    // Note: deposit() and withdrawTo() are already inherited from BasePaymaster
    // Note: getDeposit() is already inherited from BasePaymaster
}