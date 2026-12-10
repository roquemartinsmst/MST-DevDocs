/**
 * Generates versioned enterprise audit-pack PDFs into public/audit-pack/.
 * Usage: node scripts/generate-audit-pdfs.mjs
 */
import React from 'react';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { Document, Page, Rect, Line, Polygon, Svg, StyleSheet, Text, View, renderToFile } from '@react-pdf/renderer';

const h = React.createElement;
const outDir = path.resolve(import.meta.dirname, '..', 'public', 'audit-pack');
mkdirSync(outDir, { recursive: true });

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 9.5, fontFamily: 'Helvetica', color: '#17110f', lineHeight: 1.45 },
  brand: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: '#cf1018', letterSpacing: 1, marginBottom: 4 },
  h1: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  meta: { fontSize: 8.5, color: '#6b625d', marginBottom: 14 },
  h2: { fontSize: 11.5, fontFamily: 'Helvetica-Bold', marginTop: 14, marginBottom: 6, color: '#17110f' },
  p: { marginBottom: 6, color: '#332b28' },
  box: { marginTop: 6, marginBottom: 10, borderWidth: 1, borderColor: '#e5ded9', borderRadius: 4, overflow: 'hidden' },
  thead: { flexDirection: 'row', backgroundColor: '#f6f3f1', paddingVertical: 6, paddingHorizontal: 8 },
  row: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#ebe5e1', paddingVertical: 6, paddingHorizontal: 8 },
  th: { fontFamily: 'Helvetica-Bold', fontSize: 8.5, color: '#4d4440' },
  cellLabel: { width: '32%', fontFamily: 'Helvetica-Bold', paddingRight: 8 },
  cellBody: { width: '68%', color: '#332b28' },
  cellCheck: { width: '28%', fontFamily: 'Helvetica-Bold', paddingRight: 8 },
  cellCtrl: { width: '48%', paddingRight: 8, color: '#332b28' },
  cellVerify: { width: '24%', color: '#6b625d', fontSize: 8.5 },
  diagramBox: {
    marginTop: 6,
    marginBottom: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5ded9',
    borderRadius: 4,
    backgroundColor: '#faf8f7',
  },
  note: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f6f3f1',
    borderLeftWidth: 3,
    borderLeftColor: '#cf1018',
    fontSize: 8.5,
    color: '#4d4440',
  },
  foot: {
    position: 'absolute',
    bottom: 26,
    left: 40,
    right: 40,
    fontSize: 8,
    color: '#6b625d',
    borderTopWidth: 1,
    borderTopColor: '#ebe5e1',
    paddingTop: 6,
  },
});

function PosaArchitectureDoc() {
  return h(
    Document,
    { title: 'MST Blockchain — Parlia PoSA Consensus & Finality Architecture (v1.0)' },
    h(
      Page,
      { size: 'A4', style: s.page },
      h(Text, { style: s.brand }, 'MST BLOCKCHAIN · ENTERPRISE AUDIT PACK'),
      h(Text, { style: s.h1 }, 'Parlia PoSA Consensus & Finality Architecture'),
      h(Text, { style: s.meta }, 'Version 1.0 · Published 2026-12-10 · Networks: MST Mainnet (4646) & Coral Testnet (54635)'),
      h(
        Text,
        { style: s.p },
        'MST Blockchain runs a Geth-derived EVM client secured by Parlia Proof of Staked Authority (PoSA). A bounded validator set seals blocks every 3.0 seconds on a predictable round-robin schedule while fast finality attestations prevent chain reorganizations after ~1 block.',
      ),
      h(Text, { style: s.h2 }, 'Consensus, Execution & Finality Flow'),
      h(
        View,
        { style: s.diagramBox },
        h(
          Svg,
          { width: '500', height: '145', viewBox: '0 0 500 145' },
          // Box 1: Governance & Staking
          h(Rect, { x: '6', y: '10', width: '145', height: '56', rx: '4', fill: '#ffffff', stroke: '#cf1018', strokeWidth: '1.2' }),
          h(Text, { x: '14', y: '26', style: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', fill: '#17110f' } }, '1. Validator Selection'),
          h(Text, { x: '14', y: '39', style: { fontSize: 7.5, fill: '#4d4440' } }, 'StakeCredit (0x...2003)'),
          h(Text, { x: '14', y: '50', style: { fontSize: 7.5, fill: '#4d4440' } }, 'MSTGovernor (0x...2004)'),
          h(Text, { x: '14', y: '60', style: { fontSize: 7.5, fill: '#4d4440' } }, '14 Active Validators'),
          // Arrow 1 -> 2
          h(Line, { x1: '151', y1: '38', x2: '175', y2: '38', stroke: '#6b625d', strokeWidth: '1.2' }),
          h(Polygon, { points: '175,34 182,38 175,42', fill: '#6b625d' }),
          // Box 2: Block Production & EVM
          h(Rect, { x: '182', y: '10', width: '150', height: '56', rx: '4', fill: '#ffffff', stroke: '#17110f', strokeWidth: '1.2' }),
          h(Text, { x: '190', y: '26', style: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', fill: '#17110f' } }, '2. Block Sealing & Osaka EVM'),
          h(Text, { x: '190', y: '39', style: { fontSize: 7.5, fill: '#4d4440' } }, 'In-turn round-robin every 3.0 s'),
          h(Text, { x: '190', y: '50', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Block limit 30M · Tx cap 16.7M'),
          h(Text, { x: '190', y: '60', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Sealed header + difficulty: 2'),
          // Arrow 2 -> 3
          h(Line, { x1: '332', y1: '38', x2: '356', y2: '38', stroke: '#6b625d', strokeWidth: '1.2' }),
          h(Polygon, { points: '356,34 363,38 356,42', fill: '#6b625d' }),
          // Box 3: Fast Finality
          h(Rect, { x: '363', y: '10', width: '131', height: '56', rx: '4', fill: '#ffffff', stroke: '#15803d', strokeWidth: '1.2' }),
          h(Text, { x: '371', y: '26', style: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', fill: '#15803d' } }, '3. Fast Finality'),
          h(Text, { x: '371', y: '39', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Validator attestation quorum'),
          h(Text, { x: '371', y: '50', style: { fontSize: 7.5, fill: '#4d4440' } }, 'finalized ~1 block behind head'),
          h(Text, { x: '371', y: '60', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Settlement window: ~3-6 s'),
          // Lower bar: RPC & Slashing
          h(Rect, { x: '6', y: '84', width: '238', height: '48', rx: '4', fill: '#ffffff', stroke: '#d6cec8', strokeWidth: '1' }),
          h(Text, { x: '14', y: '100', style: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', fill: '#17110f' } }, 'Slashing & Fault Isolation'),
          h(Text, { x: '14', y: '113', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Double-signing -> Stake slash + set removal'),
          h(Text, { x: '14', y: '124', style: { fontSize: 7.5, fill: '#4d4440' } }, 'Extended downtime -> Slash + validator jailing'),
          h(Rect, { x: '256', y: '84', width: '238', height: '48', rx: '4', fill: '#ffffff', stroke: '#d6cec8', strokeWidth: '1' }),
          h(Text, { x: '264', y: '100', style: { fontSize: 8.5, fontFamily: 'Helvetica-Bold', fill: '#17110f' } }, 'Application Verification Interfaces'),
          h(Text, { x: '264', y: '113', style: { fontSize: 7.5, fill: '#4d4440' } }, 'JSON-RPC: latest / safe / finalized block tags'),
          h(Text, { x: '264', y: '124', style: { fontSize: 7.5, fill: '#4d4440' } }, 'MST RPC: eth_getFinalizedBlock & eth_getProof'),
        ),
      ),
      h(Text, { style: s.h2 }, 'Protocol & Consensus Specifications (Mainnet)'),
      h(
        View,
        { style: s.box },
        h(
          View,
          { style: s.thead },
          h(Text, { style: [s.th, s.cellLabel] }, 'Parameter'),
          h(Text, { style: [s.th, s.cellBody] }, 'Observed Mainnet Configuration'),
        ),
        ...[
          ['Client Engine', 'Geth-derived execution client (Geth/v1.7.8 MST) with Osaka EVM ruleset'],
          ['Consensus Model', 'Parlia Proof of Staked Authority (PoSA) with stake-weighted validator election'],
          ['Active Validator Set', '14 active validators (verified via eth_getFinalizedBlock valid range [1, 14])'],
          ['Block Time & Cadence', '3.0 seconds per block (~28,800 blocks/day), round-robin validator turns'],
          ['Finality Guarantee', 'Fast finality: finalized tag trails latest by ~1 block (~3-6 s); irreversible without slashable equivocation'],
          ['Gas Model & Limits', 'Base fee = 0, default gas price = 1 gwei; 30,000,000 block limit; 16,777,216 (2^24) per-tx gas cap'],
          ['System Contracts (Verified)', 'StakeCredit (0x...2003), MSTGovernor (0x...2004), GovToken (0x...2005) on Mainnet MSTScan'],
        ].map(([k, v]) =>
          h(
            View,
            { key: k, style: s.row },
            h(Text, { style: s.cellLabel }, k),
            h(Text, { style: s.cellBody }, v),
          ),
        ),
      ),
      h(
        Text,
        { style: s.note },
        'Integration rule: Credit financial deposits, settle RWA/escrow milestones, and advance indexers using the finalized block tag rather than latest. Never rely on block.prevrandao (returns difficulty 2 on Parlia) for randomness.',
      ),
      h(
        Text,
        { style: s.foot },
        'MST Blockchain Developer Portal · docs.mstblockchain.com · Architecture reference derived from live Mainnet RPC verification.',
      ),
    ),
  );
}

function DataPrivacyChecklistDoc() {
  return h(
    Document,
    { title: 'MST Blockchain — Data-Privacy & Compliance Architecture Checklist (v1.0)' },
    h(
      Page,
      { size: 'A4', style: s.page },
      h(Text, { style: s.brand }, 'MST BLOCKCHAIN · ENTERPRISE AUDIT PACK'),
      h(Text, { style: s.h1 }, 'Data-Privacy & Compliance Architecture Checklist'),
      h(Text, { style: s.meta }, 'Version 1.0 · Published 2026-12-10 · Technical alignment reference (GDPR / DPDP / Enterprise Audits)'),
      h(
        Text,
        { style: s.p },
        'Because transactions and contract state on MST Mainnet are public and immutable, regulated enterprise deployments must keep personal identifiable information (PII) off-chain while anchoring only proofs, commitments, or pseudonymous identifiers on-chain.',
      ),
      h(Text, { style: s.h2 }, '1. Application & Smart Contract Privacy Controls'),
      h(
        View,
        { style: s.box },
        h(
          View,
          { style: s.thead },
          h(Text, { style: [s.th, s.cellCheck] }, 'Control Area'),
          h(Text, { style: [s.th, s.cellCtrl] }, 'Required Architecture Practice'),
          h(Text, { style: [s.th, s.cellVerify] }, 'Verification'),
        ),
        ...[
          [
            'Zero PII On-Chain',
            'Never emit or store names, emails, tax IDs, phone numbers, or raw KYC documents in calldata, storage, or event logs.',
            'Contract & event schema review',
          ],
          [
            'Hash Anchoring Only',
            'Store salted keccak256 hashes or Merkle roots on-chain; keep PDFs, invoices, and records in encrypted off-chain storage.',
            'Off-chain hash recomputation',
          ],
          [
            'Right-to-Erasure Pattern',
            'Bind off-chain PII to revocable database rows or per-user encryption keys so deleting the off-chain key renders anchored hashes unrecoverable.',
            'Key deletion & retention test',
          ],
          [
            'Permissioned Whitelists',
            'For RWA/regulated assets, store only boolean allow-list flags per wallet address on-chain; keep KYC/AML dossiers inside the compliance provider.',
            '_update() transfer hook audit',
          ],
          [
            'Public Verification Pages',
            'Verify certificates, supply-chain lots, and redemptions via document hashes without exposing holder identity to public verifiers.',
            '/verify & /track endpoint test',
          ],
        ].map(([area, ctrl, ver]) =>
          h(
            View,
            { key: area, style: s.row },
            h(Text, { style: s.cellCheck }, area),
            h(Text, { style: s.cellCtrl }, ctrl),
            h(Text, { style: s.cellVerify }, ver),
          ),
        ),
      ),
      h(Text, { style: s.h2 }, '2. Key Custody, Access Control & Portal Privacy'),
      h(
        View,
        { style: s.box },
        h(
          View,
          { style: s.thead },
          h(Text, { style: [s.th, s.cellCheck] }, 'Control Area'),
          h(Text, { style: [s.th, s.cellCtrl] }, 'Required Architecture Practice'),
          h(Text, { style: [s.th, s.cellVerify] }, 'Verification'),
        ),
        ...[
          [
            'Non-Custodial Signing',
            'Browser dApps connect via EIP-6963 (MetaMask, BridgeKey) or hardware passkeys (Osaka P256VERIFY 0x100); never collect seed phrases.',
            'Frontend wallet flow review',
          ],
          [
            'Deployer & Admin Custody',
            'Transfer admin/upgrader roles from single EOAs to M-of-N multisig wallets and timelocks before Mainnet launch.',
            'MSTScan verified owner check',
          ],
          [
            'Backend Secrets Hygiene',
            'Isolate relayer and deployer keys in hardware modules or cloud KMS/secrets managers; rotate compromised keys immediately.',
            'CI secret scanning + KMS IAM',
          ],
          [
            'Docs Portal Telemetry',
            'The MST Developer Portal requests zero keys/signatures, uses no tracking cookies, and excludes wallet addresses/IPs from analytics.',
            'Portal network tab & source audit',
          ],
        ].map(([area, ctrl, ver]) =>
          h(
            View,
            { key: area, style: s.row },
            h(Text, { style: s.cellCheck }, area),
            h(Text, { style: s.cellCtrl }, ctrl),
            h(Text, { style: s.cellVerify }, ver),
          ),
        ),
      ),
      h(
        Text,
        { style: s.note },
        'Disclaimer: This checklist provides technical architecture guidance for building privacy-preserving systems on MST Blockchain and does not constitute formal legal advice. Review deployments with your organization’s Data Protection Officer and legal counsel.',
      ),
      h(
        Text,
        { style: s.foot },
        'MST Blockchain Developer Portal · docs.mstblockchain.com · Enterprise Audit Readiness Pack v1.0',
      ),
    ),
  );
}

await renderToFile(h(PosaArchitectureDoc), path.join(outDir, 'mst-posa-architecture-v1.0.pdf'));
await renderToFile(h(DataPrivacyChecklistDoc), path.join(outDir, 'mst-data-privacy-checklist-v1.0.pdf'));
console.log('Generated audit-pack PDFs in', outDir);
