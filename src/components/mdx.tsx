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
  CompatibilityMatrix,
  EvmFeatureMatrix,
  NetworkChangelog,
  NetworkValue,
  PendingNetworkNotice,
} from './network/tables';
import { DeveloperUpdates } from './network/updates-feed';
import { AddToWalletButton } from './wallet/add-to-wallet-button';
import { RpcPlayground } from './rpc/rpc-playground';
import { RpcMethod, RpcMethodIndex } from './rpc/rpc-method';
import { CostEstimator } from './enterprise/cost-estimator';
import { BlueprintArchitecture } from './enterprise/blueprint-architecture';
import { MainnetChecklist } from './production/mainnet-checklist';
import { ConnectAIToolsPanel } from './header/connect-ai-tools';
import { Pending } from './network/pending';
import { RoleRouter } from './page/role-router';
import { TxLifecycle } from './page/tx-lifecycle';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...TabsComponents,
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
    CompatibilityMatrix,
    EvmFeatureMatrix,
    NetworkChangelog,
    DeveloperUpdates,
    NetworkValue,
    PendingNetworkNotice,
    AddToWalletButton,
    RpcPlayground,
    RpcMethod,
    RpcMethodIndex,
    CostEstimator,
    BlueprintArchitecture,
    MainnetChecklist,
    ConnectAIToolsPanel,
    Pending,
    RoleRouter,
    TxLifecycle,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
