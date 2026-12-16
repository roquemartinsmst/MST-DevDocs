export type SolidityExample = {
  id: string;
  label: string;
  fileName: string;
  version: '0.8.33' | '0.8.31' | '0.8.29' | '0.8.24';
  evmVersion: 'osaka' | 'cancun';
  description: string;
  code: string;
};

export const solidityExamples: SolidityExample[] = [
  {
    id: 'counter',
    label: 'Counter (Quickstart)',
    fileName: 'Counter.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Minimal stateful contract with a constructor argument, a setter, and events.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

contract Counter {
    uint256 public number;

    event NumberChanged(uint256 indexed newNumber, address indexed caller);

    constructor(uint256 initialNumber) {
        number = initialNumber;
    }

    function setNumber(uint256 newNumber) public {
        number = newNumber;
        emit NumberChanged(newNumber, msg.sender);
    }

    function increment() public {
        number += 1;
        emit NumberChanged(number, msg.sender);
    }
}
`,
  },
  {
    id: 'mep20',
    label: 'MEP-20 Token (OpenZeppelin)',
    fileName: 'MyToken.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'ERC-20 / MEP-20 fungible token with EIP-2612 Permit and owner minting.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract MyToken is ERC20, ERC20Permit, Ownable {
    constructor(address initialOwner)
        ERC20("MyToken", "MTK")
        ERC20Permit("MyToken")
        Ownable(initialOwner)
    {
        _mint(initialOwner, 1_000_000 * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
`,
  },
  {
    id: 'osaka-clz',
    label: 'Osaka CLZ Opcode',
    fileName: 'OsakaMath.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Uses EIP-7939 CLZ (0x1E) supported on MST Mainnet & Coral (fails on Legacy).',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

contract OsakaMath {
    /// @notice Count leading zero bits using Osaka EIP-7939 CLZ opcode.
    function leadingZeros(uint256 x) public pure returns (uint256 n) {
        assembly {
            n := clz(x)
        }
    }

    /// @notice Returns floor(log2(x)) in constant gas via CLZ.
    function log2(uint256 x) public pure returns (uint256) {
        require(x > 0, "Zero input");
        return 255 - leadingZeros(x);
    }
}
`,
  },
  {
    id: 'passkey',
    label: 'Passkey P256VERIFY (0x100)',
    fileName: 'PasskeyVerifier.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Native secp256r1 / WebAuthn signature verification via Osaka precompile 0x100.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

contract PasskeyVerifier {
    address internal constant P256_PRECOMPILE = address(0x100);
    uint256 internal constant HALF_ORDER =
        uint256(0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551) / 2;

    /// @notice Verifies a canonical low-s secp256r1 signature via EIP-7951.
    function verify(
        bytes32 digest,
        bytes32 r,
        bytes32 s,
        bytes32 qx,
        bytes32 qy
    ) public view returns (bool) {
        if (uint256(s) > HALF_ORDER) return false;
        (bool ok, bytes memory out) = P256_PRECOMPILE.staticcall(
            abi.encode(digest, r, s, qx, qy)
        );
        return ok && out.length == 32 && abi.decode(out, (uint256)) == 1;
    }
}
`,
  },
  {
    id: 'gas-cap',
    label: 'Pull Payouts (16.7M Cap)',
    fileName: 'PullPayouts.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Constant-gas pull withdrawal pattern designed for the 16,777,216 tx gas cap.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

contract PullPayouts {
    address public immutable admin;
    mapping(address => uint256) public claimable;

    event Credited(address indexed recipient, uint256 amount);
    event Withdrawn(address indexed recipient, uint256 amount);

    constructor() {
        admin = msg.sender;
    }

    function credit(address recipient, uint256 amount) external payable {
        require(msg.sender == admin, "Only admin");
        require(msg.value == amount, "Value mismatch");
        claimable[recipient] += amount;
        emit Credited(recipient, amount);
    }

    function withdraw() external {
        uint256 amount = claimable[msg.sender];
        require(amount > 0, "Nothing to claim");
        claimable[msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "Transfer failed");
        emit Withdrawn(msg.sender, amount);
    }
}
`,
  },
  {
    id: 'rwa',
    label: 'Blueprint: RWA Share Token',
    fileName: 'RWAShareToken.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Whitelist-gated MEP-20 property share token with admin NAV updates and burn-to-redeem.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

contract RWAShareToken is ERC20, AccessControl, Pausable {
    bytes32 public constant COMPLIANCE_ROLE = keccak256("COMPLIANCE_ROLE");
    uint256 public pricePerShare;
    mapping(address => bool) public whitelisted;

    event Whitelisted(address indexed account, bool allowed);
    event NavUpdated(uint256 newPricePerShare);
    event RedemptionRequested(address indexed holder, uint256 shares);

    constructor(address admin, uint256 initialPrice) ERC20("PropertyShare", "PROP") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(COMPLIANCE_ROLE, admin);
        whitelisted[admin] = true;
        pricePerShare = initialPrice;
    }

    function setWhitelisted(address account, bool allowed) external onlyRole(COMPLIANCE_ROLE) {
        whitelisted[account] = allowed;
        emit Whitelisted(account, allowed);
    }

    function setPricePerShare(uint256 newPrice) external onlyRole(DEFAULT_ADMIN_ROLE) {
        pricePerShare = newPrice;
        emit NavUpdated(newPrice);
    }

    function mint(address to, uint256 amount) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _mint(to, amount);
    }

    function redeem(uint256 shares) external whenNotPaused {
        _burn(msg.sender, shares);
        emit RedemptionRequested(msg.sender, shares);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }

    function _update(address from, address to, uint256 value) internal override whenNotPaused {
        if (to != address(0)) require(whitelisted[to], "Recipient not whitelisted");
        if (from != address(0)) require(whitelisted[from], "Sender not whitelisted");
        super._update(from, to, value);
    }
}
`,
  },
  {
    id: 'supplychain',
    label: 'Blueprint: Supply Chain Provenance',
    fileName: 'SupplyChain.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Participant-gated custody tracking, off-chain document hash checkpoints, and owner recall.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract SupplyChain is AccessControl {
    bytes32 public constant MANUFACTURER_ROLE = keccak256("MANUFACTURER_ROLE");
    bytes32 public constant LOGISTICS_ROLE = keccak256("LOGISTICS_ROLE");
    bytes32 public constant INSPECTOR_ROLE = keccak256("INSPECTOR_ROLE");

    struct Product {
        address custodian;
        bytes32 metaHash;
        bool recalled;
        bool exists;
    }

    mapping(uint256 => Product) public products;

    event ProductRegistered(uint256 indexed id, address indexed custodian, bytes32 metaHash);
    event CustodyTransferred(uint256 indexed id, address indexed from, address indexed to);
    event CheckpointAdded(uint256 indexed id, string kind, bytes32 docHash, address indexed inspector);
    event Recalled(uint256 indexed id, address indexed by);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MANUFACTURER_ROLE, admin);
        _grantRole(LOGISTICS_ROLE, admin);
        _grantRole(INSPECTOR_ROLE, admin);
    }

    function registerProduct(uint256 id, bytes32 metaHash) external onlyRole(MANUFACTURER_ROLE) {
        require(!products[id].exists, "Already registered");
        products[id] = Product(msg.sender, metaHash, false, true);
        emit ProductRegistered(id, msg.sender, metaHash);
    }

    function transferCustody(uint256 id, address to) external onlyRole(LOGISTICS_ROLE) {
        Product storage p = products[id];
        require(p.exists && !p.recalled, "Unavailable");
        require(to != address(0), "Zero custodian");
        address prev = p.custodian;
        p.custodian = to;
        emit CustodyTransferred(id, prev, to);
    }

    function addCheckpoint(uint256 id, string calldata kind, bytes32 docHash) external onlyRole(INSPECTOR_ROLE) {
        require(products[id].exists, "Unknown product");
        emit CheckpointAdded(id, kind, docHash, msg.sender);
    }

    function recall(uint256 id) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(products[id].exists, "Unknown product");
        products[id].recalled = true;
        emit Recalled(id, msg.sender);
    }
}
`,
  },
  {
    id: 'certificate',
    label: 'Blueprint: Digital Certificates (Soulbound)',
    fileName: 'Certificate.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Non-transferable soulbound ERC-721 credential with document hash anchoring and revocation.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract Certificate is ERC721, AccessControl {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    uint256 private _nextId = 1;

    mapping(uint256 => bytes32) public metadataHash;
    mapping(uint256 => bool) public revoked;

    event CertificateIssued(uint256 indexed tokenId, address indexed recipient, bytes32 docHash);
    event CertificateRevoked(uint256 indexed tokenId);

    constructor(address admin) ERC721("MSTCertificate", "CERT") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
    }

    function issue(address to, bytes32 docHash) external onlyRole(ISSUER_ROLE) returns (uint256 tokenId) {
        tokenId = _nextId++;
        metadataHash[tokenId] = docHash;
        _safeMint(to, tokenId);
        emit CertificateIssued(tokenId, to, docHash);
    }

    function revoke(uint256 tokenId) external onlyRole(ISSUER_ROLE) {
        require(_ownerOf(tokenId) != address(0), "Unknown certificate");
        revoked[tokenId] = true;
        emit CertificateRevoked(tokenId);
    }

    function isValid(uint256 tokenId) external view returns (bool) {
        return _ownerOf(tokenId) != address(0) && !revoked[tokenId];
    }

    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(from == address(0) || to == address(0), "Soulbound: non-transferable");
        return super._update(to, tokenId, auth);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
`,
  },
  {
    id: 'insurance',
    label: 'Blueprint: Parametric Insurance Pool',
    fileName: 'ParametricPool.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Reserve-backed parametric insurance pool with quoted premiums, solvency caps and oracle trigger payouts.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";

contract ParametricPool is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant ORACLE_ROLE = keccak256("ORACLE_ROLE");

    struct Policy {
        address holder;
        uint256 payout;
        uint64 expiresAt;
        bool triggered;
        bool claimed;
    }

    /// @notice Premium per year of cover, in basis points of the coverage amount (500 = 5%).
    uint256 public immutable annualRateBps;
    uint256 public maxLiability;
    uint256 public nextPolicyId = 1;
    mapping(uint256 => Policy) public policies;

    event PoolFunded(address indexed provider, uint256 amount);
    event PolicyIssued(uint256 indexed id, address indexed holder, uint256 payout, uint64 expiresAt);
    event TriggerSubmitted(uint256 indexed id);
    event PolicyExpired(uint256 indexed id);
    event PayoutClaimed(uint256 indexed id, address indexed holder, uint256 amount);
    event SurplusWithdrawn(address indexed to, uint256 amount);

    constructor(address admin, address oracle, uint256 rateBps) {
        require(rateBps > 0, "Zero rate");
        annualRateBps = rateBps;
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ORACLE_ROLE, oracle);
    }

    function fundPool() external payable {
        require(msg.value > 0, "Zero value");
        emit PoolFunded(msg.sender, msg.value);
    }

    /// @notice Premium for a policy, rounded up in favor of the pool.
    function quotePremium(uint256 coverageAmount, uint64 durationSeconds) public view returns (uint256) {
        return Math.mulDiv(coverageAmount, annualRateBps * durationSeconds, 10_000 * 365 days, Math.Rounding.Ceil);
    }

    function buyPolicy(uint256 coverageAmount, uint64 durationSeconds) external payable whenNotPaused returns (uint256 id) {
        require(coverageAmount > 0 && durationSeconds > 0, "Invalid quote");
        require(msg.value == quotePremium(coverageAmount, durationSeconds), "Wrong premium");
        require(maxLiability + coverageAmount <= address(this).balance, "Pool solvency cap reached");
        maxLiability += coverageAmount;
        id = nextPolicyId++;
        policies[id] = Policy(msg.sender, coverageAmount, uint64(block.timestamp) + durationSeconds, false, false);
        emit PolicyIssued(id, msg.sender, coverageAmount, policies[id].expiresAt);
    }

    function submitTrigger(uint256 id) external onlyRole(ORACLE_ROLE) {
        Policy storage p = policies[id];
        require(p.holder != address(0) && block.timestamp <= p.expiresAt && !p.triggered, "Not eligible");
        p.triggered = true;
        emit TriggerSubmitted(id);
    }

    /// @notice Frees the reserves locked by a policy that expired without a trigger.
    function expirePolicy(uint256 id) external {
        Policy storage p = policies[id];
        require(p.holder != address(0) && block.timestamp > p.expiresAt && !p.triggered, "Not expired");
        maxLiability -= p.payout;
        delete policies[id];
        emit PolicyExpired(id);
    }

    function claimPayout(uint256 id) external nonReentrant {
        Policy storage p = policies[id];
        require(p.triggered && !p.claimed, "Not claimable");
        p.claimed = true;
        maxLiability -= p.payout;
        (bool ok, ) = payable(p.holder).call{value: p.payout}("");
        require(ok, "Payout failed");
        emit PayoutClaimed(id, p.holder, p.payout);
    }

    /// @notice Withdraws only funds that are not backing open policies.
    function withdrawSurplus(address payable to, uint256 amount) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(amount <= address(this).balance - maxLiability, "Exceeds surplus");
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "Transfer failed");
        emit SurplusWithdrawn(to, amount);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }
}
`,
  },
  {
    id: 'vesting',
    label: 'Blueprint: Linear Token Vesting',
    fileName: 'LinearVesting.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Cliff-and-linear MEP-20 vesting schedule with pull claims and safe revocation accounting.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

contract LinearVesting is AccessControl {
    using SafeERC20 for IERC20;

    struct Schedule {
        uint128 total;
        uint128 released;
        uint64 start;
        uint64 cliff;
        uint64 duration;
        bool revoked;
    }

    IERC20 public immutable token;
    mapping(address => Schedule) public schedules;

    event ScheduleCreated(address indexed beneficiary, uint128 total, uint64 cliff, uint64 duration);
    event TokensReleased(address indexed beneficiary, uint256 amount);
    event ScheduleRevoked(address indexed beneficiary, uint256 returnedToTreasury);

    constructor(address admin, IERC20 tokenAddress) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        token = tokenAddress;
    }

    function createSchedule(address beneficiary, uint128 total, uint64 start, uint64 cliffDuration, uint64 duration)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        require(schedules[beneficiary].total == 0 && duration > 0 && cliffDuration <= duration, "Invalid schedule");
        token.safeTransferFrom(msg.sender, address(this), total);
        schedules[beneficiary] = Schedule(total, 0, start, start + cliffDuration, duration, false);
        emit ScheduleCreated(beneficiary, total, start + cliffDuration, duration);
    }

    function vestedAmount(address beneficiary) public view returns (uint256) {
        Schedule memory sc = schedules[beneficiary];
        if (sc.revoked) return sc.released; // vesting stops at revocation
        if (block.timestamp < sc.cliff) return 0;
        if (block.timestamp >= sc.start + sc.duration) return sc.total;
        return (uint256(sc.total) * (block.timestamp - sc.start)) / sc.duration;
    }

    function release() external {
        Schedule storage sc = schedules[msg.sender];
        require(!sc.revoked, "Revoked");
        uint256 amount = vestedAmount(msg.sender) - sc.released;
        require(amount > 0, "Nothing vested");
        sc.released += uint128(amount);
        token.safeTransfer(msg.sender, amount);
        emit TokensReleased(msg.sender, amount);
    }

    function revoke(address beneficiary, address treasury) external onlyRole(DEFAULT_ADMIN_ROLE) {
        Schedule storage sc = schedules[beneficiary];
        require(sc.total > 0 && !sc.revoked, "Cannot revoke");
        uint256 vested = vestedAmount(beneficiary);
        uint256 claimable = vested - sc.released;
        uint256 unvested = sc.total - vested;
        sc.revoked = true;
        sc.released = uint128(vested);
        if (claimable > 0) token.safeTransfer(beneficiary, claimable);
        if (unvested > 0) token.safeTransfer(treasury, unvested);
        emit ScheduleRevoked(beneficiary, unvested);
    }
}
`,
  },
  {
    id: 'passkey-target',
    label: 'Blueprint: Passkey + ERC-2771 Target',
    fileName: 'PasskeySponsorTarget.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Combines registered P-256 keys checked via Osaka P256VERIFY (0x100) with ERC-2771 sponsored gas.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {ERC2771Context} from "@openzeppelin/contracts/metatx/ERC2771Context.sol";

contract PasskeySponsorTarget is ERC2771Context {
    address internal constant P256_PRECOMPILE = address(0x100);
    uint256 internal constant HALF_ORDER =
        uint256(0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551) / 2;

    mapping(address => uint256) public nonces;
    mapping(address => bytes32) public keyHashes; // keccak256(qx, qy) per account

    event KeyRegistered(address indexed signer, bytes32 qx, bytes32 qy);
    event ActionAuthorized(address indexed signer, uint256 nonce, bytes32 actionHash);

    constructor(address trustedForwarder) ERC2771Context(trustedForwarder) {}

    /// @notice Binds one P-256 key to the caller. Add guardian-based rotation before production.
    function registerKey(bytes32 qx, bytes32 qy) external {
        address signer = _msgSender();
        require(keyHashes[signer] == bytes32(0), "Key already registered");
        keyHashes[signer] = keccak256(abi.encode(qx, qy));
        emit KeyRegistered(signer, qx, qy);
    }

    /// @dev Checks a raw P-256 signature over \`digest\`. Browser passkeys sign a WebAuthn envelope
    /// (authenticatorData + clientDataJSON) instead, so rebuild and verify that envelope for them.
    function executeWithPasskey(
        bytes32 actionHash,
        bytes32 r,
        bytes32 s,
        bytes32 qx,
        bytes32 qy
    ) external {
        address signer = _msgSender();
        require(keyHashes[signer] == keccak256(abi.encode(qx, qy)), "Unknown key");
        uint256 nonce = nonces[signer]++;
        bytes32 digest = sha256(abi.encode(block.chainid, address(this), signer, nonce, actionHash));
        require(uint256(s) <= HALF_ORDER, "Non-canonical s");

        (bool ok, bytes memory out) = P256_PRECOMPILE.staticcall(abi.encode(digest, r, s, qx, qy));
        require(ok && out.length == 32 && abi.decode(out, (uint256)) == 1, "Invalid P-256 signature");

        emit ActionAuthorized(signer, nonce, actionHash);
    }
}
`,
  },
  {
    id: 'escrow',
    label: 'Blueprint: Milestone Escrow (Pull Payouts)',
    fileName: 'MilestoneEscrow.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'Milestone-locked B2B/grant escrow with document-hash approvals, pull withdrawals and admin refunds.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MilestoneEscrow is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant APPROVER_ROLE = keccak256("APPROVER_ROLE");

    struct Project {
        address sponsor;
        address recipient;
        uint256 funded;
        uint256 approved;
        uint256 withdrawn;
    }

    mapping(uint256 => Project) public projects;

    event Deposited(uint256 indexed projectId, address indexed sponsor, uint256 amount);
    event MilestoneApproved(uint256 indexed projectId, uint256 amount, bytes32 docHash);
    event Released(uint256 indexed projectId, address indexed recipient, uint256 amount);
    event Refunded(uint256 indexed projectId, address indexed sponsor, uint256 amount);

    constructor(address admin, address approver) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(APPROVER_ROLE, approver);
    }

    function deposit(uint256 projectId, address recipient) external payable whenNotPaused {
        require(msg.value > 0 && recipient != address(0), "Invalid deposit");
        Project storage p = projects[projectId];
        if (p.sponsor == address(0)) {
            p.sponsor = msg.sender;
            p.recipient = recipient;
        } else {
            require(p.sponsor == msg.sender && p.recipient == recipient, "Mismatch");
        }
        p.funded += msg.value;
        emit Deposited(projectId, msg.sender, msg.value);
    }

    function approveMilestone(uint256 projectId, uint256 amount, bytes32 docHash)
        external
        onlyRole(APPROVER_ROLE)
        whenNotPaused
    {
        Project storage p = projects[projectId];
        require(p.approved + amount <= p.funded, "Exceeds funded escrow");
        p.approved += amount;
        emit MilestoneApproved(projectId, amount, docHash);
    }

    function withdraw(uint256 projectId) external nonReentrant whenNotPaused {
        Project storage p = projects[projectId];
        require(msg.sender == p.recipient, "Only recipient");
        uint256 amount = p.approved - p.withdrawn;
        require(amount > 0, "Nothing approved");
        p.withdrawn += amount;
        (bool ok, ) = payable(p.recipient).call{value: amount}("");
        require(ok, "Transfer failed");
        emit Released(projectId, p.recipient, amount);
    }

    /// @notice Returns unapproved funds to the sponsor. Approved milestones stay claimable.
    function refund(uint256 projectId) external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        Project storage p = projects[projectId];
        uint256 amount = p.funded - p.approved;
        require(amount > 0, "Nothing to refund");
        p.funded = p.approved;
        (bool ok, ) = payable(p.sponsor).call{value: amount}("");
        require(ok, "Refund failed");
        emit Refunded(projectId, p.sponsor, amount);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }
}
`,
  },
  {
    id: 'carbon-credits',
    label: 'Blueprint: Carbon Credits Registry',
    fileName: 'CarbonCreditRegistry.sol',
    version: '0.8.31',
    evmVersion: 'osaka',
    description: 'ERC-1155 vintage batch carbon credit registry with verifier issuance and permanent retirement.',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

contract CarbonCreditRegistry is ERC1155, AccessControl, Pausable {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    struct Batch {
        bytes32 projectHash;
        uint16 vintageYear;
        uint256 issued;
        uint256 retired;
    }

    mapping(uint256 => Batch) public batches;

    event BatchIssued(uint256 indexed batchId, address indexed to, uint256 amount, uint16 vintageYear, bytes32 projectHash);
    event CreditsRetired(uint256 indexed batchId, address indexed account, uint256 amount, bytes32 beneficiaryRef);

    constructor(address admin, address verifier, string memory baseUri) ERC1155(baseUri) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(VERIFIER_ROLE, verifier);
    }

    function issueBatch(
        address to,
        uint256 batchId,
        uint256 tons,
        uint16 vintageYear,
        bytes32 projectHash
    ) external onlyRole(VERIFIER_ROLE) whenNotPaused {
        require(tons > 0 && batches[batchId].issued == 0, "Invalid or existing batch");
        batches[batchId] = Batch(projectHash, vintageYear, tons, 0);
        _mint(to, batchId, tons, "");
        emit BatchIssued(batchId, to, tons, vintageYear, projectHash);
    }

    function retire(uint256 batchId, uint256 tons, bytes32 beneficiaryRef) external whenNotPaused {
        require(tons > 0, "Zero amount");
        batches[batchId].retired += tons;
        _burn(msg.sender, batchId, tons);
        emit CreditsRetired(batchId, msg.sender, tons, beneficiaryRef);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }

    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal
        override
        whenNotPaused
    {
        super._update(from, to, ids, values);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC1155, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
`,
  },
];

export function getSolidityExample(id: string | null | undefined): SolidityExample {
  return solidityExamples.find((e) => e.id === id) ?? solidityExamples[0];
}
