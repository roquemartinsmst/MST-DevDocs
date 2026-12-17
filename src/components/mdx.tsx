import defaultMdxComponents from 'fumadocs-ui/mdx';
import * as TabsComponents from 'fumadocs-ui/components/tabs';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import type { MDXComponents } from 'mdx/types';
import { FaucetButton, NetworkCard, NetworkCards } from './network/network-cards';
import {
  CanonicalContracts,
  NetworkChangelog,
  NetworkValue,
  PendingNetworkNotice,
} from './network/tables';
import { DeveloperUpdates } from './network/updates-feed';
import { AddToWalletButton } from './wallet/add-to-wallet-button';
import { RpcPlayground } from './rpc/rpc-playground';
import { SolidityPlayground } from './tools/solidity-playground';
import { RpcMethod, RpcMethodIndex } from './rpc/rpc-method';
import { CostEstimator } from './enterprise/cost-estimator';
import { BlueprintArchitecture } from './enterprise/blueprint-architecture';
import { BlueprintContract } from './enterprise/blueprint-contract';
import { MainnetChecklist } from './production/mainnet-checklist';
import { ConnectAIToolsPanel } from './header/connect-ai-tools';
import { Pending } from './network/pending';
import { DocCodeBlock } from './ui/doc-code-block';
import { RoleRouter } from './page/role-router';
import { TxLifecycle } from './page/tx-lifecycle';
import { KeyToAddress } from './page/key-to-address';
import { WasmifyFlow } from './page/wasmify-flow';
import { FortunXFlow } from './page/fortunx-flow';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...TabsComponents,
    pre: DocCodeBlock,
    Step,
    Steps,
    File,
    Files,
    Folder,
    Accordion,
    Accordions,
    TypeTable,
    FaucetButton,
    NetworkCard,
    NetworkCards,
    CanonicalContracts,
    NetworkChangelog,
    DeveloperUpdates,
    NetworkValue,
    PendingNetworkNotice,
    AddToWalletButton,
    RpcPlayground,
    SolidityPlayground,
    RpcMethod,
    RpcMethodIndex,
    CostEstimator,
    BlueprintArchitecture,
    BlueprintContract,
    MainnetChecklist,
    ConnectAIToolsPanel,
    Pending,
    RoleRouter,
    TxLifecycle,
    KeyToAddress,
    WasmifyFlow,
    FortunXFlow,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
