import { ArrowDown, ArrowRight, Cpu, FileCode2, Server, User, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

type Layer = 'actor' | 'offchain' | 'onchain' | 'precompile';

type ArchNode = {
  title: string;
  layer: Layer;
  call?: string;
  detail: string;
};

type ArchStage = {
  heading: string;
  nodes: ArchNode[];
};

type BlueprintSpec = {
  caption: string;
  stages: [ArchStage, ArchStage, ArchStage];
};

const layerMeta: Record<Layer, { label: string; Icon: LucideIcon; onChain: boolean }> = {
  actor: { label: 'Participant', Icon: User, onChain: false },
  offchain: { label: 'Off-chain', Icon: Server, onChain: false },
  onchain: { label: 'Contract', Icon: FileCode2, onChain: true },
  precompile: { label: 'Precompile', Icon: Cpu, onChain: true },
};

const specs = {
  'real-estate-tokenization': {
    caption: 'Permissioned RWA lifecycle: off-chain KYC writes whitelist flags only, while RWAShareToken enforces transfers and emits redemption events.',
    stages: [
      {
        heading: '1. Onboarding & Admin',
        nodes: [
          {
            title: 'Investor → KYC / Compliance',
            layer: 'offchain',
            call: 'addToWhitelist(addr)',
            detail: 'Verifies identity off-chain and writes only the approved wallet flag on-chain.',
          },
          {
            title: 'Issuer Multisig & NAV Admin',
            layer: 'actor',
            call: 'mint() · setPricePerShare()',
            detail: 'Approves share issuance and publishes auditable NAV updates.',
          },
        ],
      },
      {
        heading: '2. Core Token Contract',
        nodes: [
          {
            title: 'RWAShareToken (ERC-20)',
            layer: 'onchain',
            call: '_update() · redeem()',
            detail: 'Checks whitelist on every transfer/transferFrom; burn-to-redeem emits RedemptionRequested.',
          },
        ],
      },
      {
        heading: '3. Settlement & Reporting',
        nodes: [
          {
            title: 'Off-chain Settlement',
            layer: 'offchain',
            call: 'Fiat payout',
            detail: 'Processes fiat redemption once RedemptionRequested sits in a finalized block.',
          },
          {
            title: 'Indexer & Investor UI',
            layer: 'offchain',
            call: 'Reads events',
            detail: 'Tracks balances, NAV history, and redemption status from contract logs.',
          },
        ],
      },
    ],
  },
  'supply-chain': {
    caption: 'Role-gated provenance flow: supply-chain partners anchor document hashes on-chain while QR scans verify records against off-chain files.',
    stages: [
      {
        heading: '1. Role-Gated Writes',
        nodes: [
          {
            title: 'Manufacturer & Logistics',
            layer: 'actor',
            call: 'registerProduct() · transferCustody()',
            detail: 'Registers batches and updates current custodian (optionally gasless via ERC-2771).',
          },
          {
            title: 'Inspector & Owner Multisig',
            layer: 'actor',
            call: 'addCheckpoint() · recall()',
            detail: 'Logs inspection/certification hashes or triggers owner-only product recalls.',
          },
        ],
      },
      {
        heading: '2. State & File Storage',
        nodes: [
          {
            title: 'SupplyChain Contract',
            layer: 'onchain',
            call: 'AccessControl · Events',
            detail: 'Stores product ID, custodian, status, checkpoint hashes, and timestamps.',
          },
          {
            title: 'IPFS / Object Storage',
            layer: 'offchain',
            call: 'SHA-256 / keccak256',
            detail: 'Holds photos, certificates, PDFs, and sensor logs referenced by on-chain hashes.',
          },
        ],
      },
      {
        heading: '3. Public Verification',
        nodes: [
          {
            title: 'Indexer → /track/[productId]',
            layer: 'offchain',
            call: 'QR code scan',
            detail: 'Package QR opens custody timeline, recall alerts, and file hash verification.',
          },
        ],
      },
    ],
  },
  'digital-certificates': {
    caption: 'Soulbound credential issuance and public verification: PII stays off-chain while /verify/[tokenId] checks revocation and hash integrity on-chain.',
    stages: [
      {
        heading: '1. Issuance & Off-chain PDF',
        nodes: [
          {
            title: 'Issuer Admin',
            layer: 'actor',
            call: 'issue() · batchIssue() · revoke()',
            detail: 'Mints non-transferable credentials or updates revocation status.',
          },
          {
            title: 'Certificate PDF & PII',
            layer: 'offchain',
            call: 'keccak256(document)',
            detail: 'Personal records and PDF stay off-chain; only the document hash goes on-chain.',
          },
        ],
      },
      {
        heading: '2. On-chain Registry',
        nodes: [
          {
            title: 'Certificate (Soulbound ERC-721)',
            layer: 'onchain',
            call: 'isValid(tokenId) · metadataHash',
            detail: 'Blocks transfers and optionally verifies institutional P-256 attestations (0x100).',
          },
        ],
      },
      {
        heading: '3. Instant Verification',
        nodes: [
          {
            title: 'Holder QR → /verify/[tokenId]',
            layer: 'offchain',
            call: 'Reads contract state',
            detail: 'Recomputes the presented PDF hash and checks isValid() → Valid, Revoked, or Tampered.',
          },
        ],
      },
    ],
  },
  'parametric-insurance': {
    caption: 'Pool-backed parametric insurance: reserves cover max liability upfront and oracle triggers unlock automated payouts after block finality.',
    stages: [
      {
        heading: '1. Funding & Oracle Feed',
        nodes: [
          {
            title: 'Liquidity Providers & Policyholder',
            layer: 'actor',
            call: 'fundPool() · buyPolicy(quote)',
            detail: 'LPs fund underwriting reserves; policyholders purchase coverage against quotes.',
          },
          {
            title: 'Oracle / Attestor Service',
            layer: 'offchain',
            call: 'submitTrigger(id)',
            detail: 'Delivers signed external measurements (weather, flight delay, uptime) on-chain.',
          },
        ],
      },
      {
        heading: '2. Underwriting Pool',
        nodes: [
          {
            title: 'ParametricPool',
            layer: 'onchain',
            call: 'maxLiability <= poolBalance',
            detail: 'Locks reserves per active policy with AccessControl and Pausable safeguards.',
          },
        ],
      },
      {
        heading: '3. Automated Settlement',
        nodes: [
          {
            title: 'Policyholder Payout',
            layer: 'onchain',
            call: 'claimPayout(policyId)',
            detail: 'Releases claim automatically once the trigger sits in a finalized block and meets threshold.',
          },
          {
            title: 'Claims & Policy UI',
            layer: 'offchain',
            call: 'Event stream',
            detail: 'Displays policy windows, oracle measurements, and payout receipts.',
          },
        ],
      },
    ],
  },
  'token-vesting-and-loyalty': {
    caption: 'Pull-based token distribution: schedules lock ProjectToken in Vesting while beneficiaries and stakers pull claims within the 16.7M gas cap.',
    stages: [
      {
        heading: '1. Allocation & Sponsorship',
        nodes: [
          {
            title: 'Treasury Multisig',
            layer: 'actor',
            call: 'createSchedule()',
            detail: 'Funds ProjectToken (MEP-20) allocations and configures cliff/linear schedules.',
          },
          {
            title: 'ERC-2771 Relayer (optional)',
            layer: 'offchain',
            call: 'Sponsors gas',
            detail: 'Covers MSTC fees so loyalty users claim rewards without holding gas tokens.',
          },
        ],
      },
      {
        heading: '2. Distribution Contracts',
        nodes: [
          {
            title: 'Vesting Contract',
            layer: 'onchain',
            call: 'release()',
            detail: 'Unlocks ProjectToken linearly post-cliff with safe revocation accounting.',
          },
          {
            title: 'Staking / Loyalty Pool',
            layer: 'onchain',
            call: 'stake() · claimReward()',
            detail: 'Tracks rewards via a 1e18-scaled pull accumulator (bounded gas per claim).',
          },
        ],
      },
      {
        heading: '3. Pull Claims & Tracking',
        nodes: [
          {
            title: 'Beneficiaries & Users',
            layer: 'actor',
            call: 'Receive ProjectToken',
            detail: 'Users pull unlocked or earned MEP-20 tokens directly without push-loop limits.',
          },
          {
            title: 'Indexer & Portfolio UI',
            layer: 'offchain',
            call: 'Reads contract events',
            detail: 'Displays vested balances, pending rewards, and claim history.',
          },
        ],
      },
    ],
  },
  'passkey-custody-and-gasless': {
    caption: 'Seedless WebAuthn execution on Osaka: device hardware signs P-256 challenges, a relayer pays MSTC gas, and 0x100 verifies signatures on-chain.',
    stages: [
      {
        heading: '1. Hardware Signer & Relayer',
        nodes: [
          {
            title: 'Device Passkey / HSM',
            layer: 'actor',
            call: 'Signs WebAuthn digest',
            detail: 'Signs challenge with non-exportable secp256r1 (P-256) key via Face ID or Touch ID.',
          },
          {
            title: 'App + Relayer API',
            layer: 'offchain',
            call: 'Pays MSTC gas',
            detail: 'Enforces per-user rate limits and submits the signed meta-transaction.',
          },
        ],
      },
      {
        heading: '2. Forwarder & Precompile',
        nodes: [
          {
            title: 'ERC2771Forwarder + PasskeyAccount',
            layer: 'onchain',
            call: 'Checks nonce & _msgSender()',
            detail: 'Validates deadline, WebAuthn RP ID hash, and canonical low-s signature format.',
          },
          {
            title: 'P256VERIFY Precompile (0x100)',
            layer: 'precompile',
            call: 'staticcall(0x100)',
            detail: 'Osaka EIP-7951 native secp256r1 verification at low gas cost.',
          },
        ],
      },
      {
        heading: '3. Target Execution',
        nodes: [
          {
            title: 'Target Application Contracts',
            layer: 'onchain',
            call: 'Executes action',
            detail: 'Runs RWA, SupplyChain, or Loyalty calls under the smart account identity.',
          },
        ],
      },
    ],
  },
  'milestone-escrow': {
    caption: 'Auditable B2B and grant escrow: approvals credit tranches internally so recipients pull payouts via withdraw() under MST finality rules.',
    stages: [
      {
        heading: '1. Funding & Verification',
        nodes: [
          {
            title: 'Sponsor / Donor',
            layer: 'actor',
            call: 'deposit(projectId, amount)',
            detail: 'Locks project funds (ERC-20 or MSTC) into MilestoneEscrow.',
          },
          {
            title: 'Approver Multisig / Auditor',
            layer: 'actor',
            call: 'approveMilestone(id, docHash)',
            detail: 'Reviews off-chain invoices/reports and records approval + document hash on-chain.',
          },
        ],
      },
      {
        heading: '2. Escrow Contract',
        nodes: [
          {
            title: 'MilestoneEscrow',
            layer: 'onchain',
            call: 'Pull accounting · Timeout refund',
            detail: 'Enforces milestone caps, ReentrancyGuard, Pausable, and multisig dispute refunds.',
          },
        ],
      },
      {
        heading: '3. Pull Release & Audit Trail',
        nodes: [
          {
            title: 'Recipient / Vendor',
            layer: 'actor',
            call: 'withdraw()',
            detail: 'Pulls approved tranches individually once finalized (~1 block behind head).',
          },
          {
            title: 'Public Impact Dashboard',
            layer: 'offchain',
            call: 'Deposited · Released events',
            detail: 'Streams deposits, milestone approvals, disbursements, and refunds.',
          },
        ],
      },
    ],
  },
  'carbon-credits': {
    caption: 'Auditable carbon credit lifecycle: verified batches mint ERC-1155 credits per vintage, while retire() permanently burns offsets to prevent double-counting.',
    stages: [
      {
        heading: '1. Verification & Issuance',
        nodes: [
          {
            title: 'Registry & Auditor (VVB)',
            layer: 'actor',
            call: 'issueBatch(to, batchId, tons)',
            detail: 'Verifies methodology and issuance caps off-chain before minting vintage batches.',
          },
          {
            title: 'MRV & Methodology Files',
            layer: 'offchain',
            call: 'keccak256(dossier)',
            detail: 'Keeps satellite data, baseline audits, and serial logs off-chain; stores hashes on-chain.',
          },
        ],
      },
      {
        heading: '2. Core Registry Contract',
        nodes: [
          {
            title: 'CarbonCreditRegistry (ERC-1155)',
            layer: 'onchain',
            call: 'AccessControl · Pausable · _burn()',
            detail: 'Tracks issued vs retired tonnages per batch ID and blocks retired credits from reuse.',
          },
        ],
      },
      {
        heading: '3. Retirement & ESG Proof',
        nodes: [
          {
            title: 'Corporate Buyer',
            layer: 'actor',
            call: 'retire(batchId, amount, ref)',
            detail: 'Permanently burns credits to claim offsets with an auditable beneficiary reference.',
          },
          {
            title: 'Public Climate Ledger',
            layer: 'offchain',
            call: 'CreditsRetired events',
            detail: 'Indexes issued vs retired supply across vintages for third-party ESG reporting.',
          },
        ],
      },
    ],
  },
} satisfies Record<string, BlueprintSpec>;

export type BlueprintId = keyof typeof specs;

/** Architecture flow diagram for enterprise blueprint pages. */
export function BlueprintArchitecture({ id }: { id: BlueprintId }) {
  const spec = specs[id];
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-lg border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-4 py-2.5">
        <span className="font-mono text-xs font-medium text-fd-muted-foreground">Architecture flow</span>
        <div className="flex items-center gap-4 text-[11px] font-mono text-fd-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-fd-primary" aria-hidden="true" />
            On-chain
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px] border border-dashed border-fd-muted-foreground" aria-hidden="true" />
            Off-chain
          </span>
        </div>
      </div>

      <div className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch">
        {spec.stages.map((stage, i) => (
          <div key={stage.heading} className="contents">
            <div className="flex flex-col rounded-lg border border-fd-border bg-fd-background p-3.5">
              <p className="eyebrow mb-2.5">{stage.heading}</p>
              <div className="flex flex-1 flex-col justify-center gap-2.5">
                {stage.nodes.map((node) => {
                  const meta = layerMeta[node.layer];
                  const Icon = meta.Icon;
                  return (
                    <div
                      key={node.title}
                      className={cn(
                        'rounded-lg p-3',
                        meta.onChain
                          ? 'border border-fd-border border-l-2 border-l-fd-primary bg-fd-card'
                          : 'border border-dashed border-fd-border bg-fd-background',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-fd-foreground">{node.title}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 font-mono text-[11px] text-fd-muted-foreground">
                          <Icon className="size-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                      </div>
                      {node.call && (
                        <p className="mt-1.5 inline-block rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[0.72rem] text-fd-foreground">
                          {node.call}
                        </p>
                      )}
                      <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">{node.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {i < spec.stages.length - 1 && (
              <div className="flex items-center justify-center text-fd-muted-foreground" aria-hidden="true">
                <ArrowRight className="hidden size-4 lg:block" />
                <ArrowDown className="size-4 lg:hidden" />
              </div>
            )}
          </div>
        ))}
      </div>

      <figcaption className="border-t border-fd-border px-4 py-2 text-xs text-fd-muted-foreground">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
