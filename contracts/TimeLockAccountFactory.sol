// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./TimeLockAccount.sol";

contract TimeLockAccountFactory {
    IEntryPoint public immutable entryPoint;

    mapping(address => mapping(uint256 => address)) public wallets;

    constructor(IEntryPoint _entryPoint) {
        entryPoint = _entryPoint;
    }

    function createAccount(
        address owner,
        uint256 unlockTime
    ) public returns (TimeLockAccount) {
        TimeLockAccount account = new TimeLockAccount(entryPoint, unlockTime, owner);
        wallets[owner][unlockTime] = address(account);
        return account;
    }

    function getAddress(
        address owner,
        uint256 unlockTime,
        bytes32 salt
    ) public view returns (address) {
        bytes memory initCode = abi.encodePacked(
            type(TimeLockAccount).creationCode,
            abi.encode(entryPoint, unlockTime, owner)
        );
        bytes32 hash = keccak256(
            abi.encodePacked(
                bytes1(0xff),
                address(this),
                salt,
                keccak256(initCode)
            )
        );
        return address(uint160(uint256(hash)));
    }
}