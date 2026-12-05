// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

/// Used in: Osaka EVM changes (CLZ opcode, P256VERIFY precompile)
contract OsakaFeatures {
    function clz(uint256 x) external pure returns (uint256 n) {
        assembly { n := clz(x) }
    }

    function verifyP256(bytes32 h, bytes32 r, bytes32 s, bytes32 qx, bytes32 qy) external view returns (bool) {
        (bool ok, bytes memory out) = address(0x100).staticcall(abi.encode(h, r, s, qx, qy));
        return ok && out.length == 32 && abi.decode(out, (uint256)) == 1;
    }
}
