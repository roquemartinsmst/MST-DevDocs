// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

/// Used in: Quickstart: Hardhat
contract Counter {
    uint256 public count;
    event Incremented(address indexed by, uint256 newCount);

    function increment() external {
        count += 1;
        emit Incremented(msg.sender, count);
    }
}
