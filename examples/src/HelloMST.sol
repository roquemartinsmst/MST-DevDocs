// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

/// Used in: Quickstart: Remix, Writing Solidity for MST
contract HelloMST {
    string public message = "Hello, MST Blockchain!";
    event MessageChanged(address indexed by, string message);

    function setMessage(string calldata newMessage) external {
        message = newMessage;
        emit MessageChanged(msg.sender, newMessage);
    }
}
