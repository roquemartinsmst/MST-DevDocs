'use client';

import { Document, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer';
import type { EstimateRow } from './cost-estimator';
import type ratesJson from '../../../config/estimator-rates.json';

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#17110f' },
  brand: { fontSize: 9, color: '#cf1018', marginBottom: 4, letterSpacing: 1 },
  h1: { fontSize: 18, fontFamily: 'Helvetica-Bold', marginBottom: 6 },
  muted: { color: '#6b625d' },
  box: { marginTop: 16, borderWidth: 1, borderColor: '#ebe5e1', borderRadius: 4 },
  row: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#ebe5e1', paddingVertical: 6, paddingHorizontal: 8 },
  head: { flexDirection: 'row', backgroundColor: '#f6f3f1', paddingVertical: 6, paddingHorizontal: 8 },
  c1: { width: '40%' },
  c: { width: '20%', textAlign: 'right' },
  warn: { marginTop: 16, padding: 8, backgroundColor: '#fdf3e2', color: '#a35a00' },
  foot: { position: 'absolute', bottom: 30, left: 40, right: 40, fontSize: 8, color: '#6b625d' },
});

const usd = (v: number) => (v < 0.01 && v > 0 ? `$${v.toFixed(Math.min(12, 1 - Math.floor(Math.log10(v))))}` : `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`);

function Report({ volume, txLabel, rows, rates }: Props) {
  return (
    <Document title="MST Transaction Cost Estimate">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>MST BLOCKCHAIN · DEVELOPER PORTAL</Text>
        <Text style={s.h1}>Transaction Cost &amp; Throughput Estimate</Text>
        <Text style={s.muted}>
          {volume.toLocaleString('en-US')} transactions/day · {txLabel} · generated {new Date().toUTCString()}
        </Text>
        <View style={s.box}>
          <View style={s.head}>
            <Text style={s.c1}>Platform</Text>
            <Text style={s.c}>Per tx</Text>
            <Text style={s.c}>Monthly</Text>
            <Text style={s.c}>Annual</Text>
          </View>
          {rows.map((r) => (
            <View key={r.id} style={s.row}>
              <View style={s.c1}>
                <Text>{r.label}</Text>
                <Text style={[s.muted, { fontSize: 8 }]}>{r.note}</Text>
              </View>
              <Text style={s.c}>{usd(r.perTxUsd)}</Text>
              <Text style={s.c}>{usd(r.monthly)}</Text>
              <Text style={s.c}>{usd(r.annual)}</Text>
            </View>
          ))}
        </View>
        {rates.isDemo && (
          <Text style={s.warn}>
            Demo prices — not live market data. Prices and gas values as of {new Date(rates.updatedAt).toUTCString()} (
            {rates.source}).
          </Text>
        )}
        <Text style={s.foot}>
          Estimates are indicative only and exclude infrastructure, audit and integration costs. Share link:{' '}
          {typeof window !== 'undefined' ? window.location.href : ''}
        </Text>
      </Page>
    </Document>
  );
}

type Props = { volume: number; txLabel: string; rows: EstimateRow[]; rates: typeof ratesJson };

export async function downloadEstimatePdf(props: Props) {
  const blob = await pdf(<Report {...props} />).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mst-cost-estimate-${props.volume}-tx-day.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
