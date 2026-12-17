/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useCallback } from 'react';
import type { FlyoutOrigin, GraphEntryPoint } from '../../../common/lib/telemetry';
import { useFlyoutApi } from '../../../flyout_v2/use_flyout_api';
import type { EntityViewMode } from '../../../../common/entity_analytics/entity_store/resolution_group';

/**
 * TODO: the first ids are taken in the order they come, without any criteria (such as the riskiest
 * first). Decide on a criteria and implement it.
 */
export const MAX_GRAPH_ENTITIES = 10;

interface UseOpenEntitiesInGraphParams {
  scopeId: string;
  origin: Extract<FlyoutOrigin, 'entity_analytics_overview' | 'entities_table'>;
}

interface OpenEntitiesInGraphParams {
  entityIds: readonly string[];
  label: string;
  entryPoint: GraphEntryPoint;
  originatingEntity?: { entityType?: string };
  mode?: EntityViewMode;
}

export const useOpenEntitiesInGraph = ({ scopeId, origin }: UseOpenEntitiesInGraphParams) => {
  const { openEntityFlyout, openEntityGraphView } = useFlyoutApi();

  return useCallback(
    ({ entityIds, label, entryPoint, originatingEntity, mode }: OpenEntitiesInGraphParams) => {
      const ids = [...new Set(entityIds)].slice(0, MAX_GRAPH_ENTITIES);
      const [firstId] = ids;
      if (!firstId) return;

      openEntityGraphView({
        entityIds: ids,
        label,
        scopeId,
        entryPoint,
        mode,
        onShowOriginatingEntity:
          originatingEntity && ids.length === 1
            ? () =>
                openEntityFlyout({
                  engineType: originatingEntity.entityType,
                  entityId: firstId,
                  entityName: label,
                  scopeId,
                  origin,
                  mode,
                })
            : undefined,
        onShowEntity: ({ engineType, entityId: shownId, entityName, mode: shownMode }) =>
          openEntityFlyout({
            engineType,
            entityId: shownId,
            entityName,
            scopeId,
            origin,
            mode: shownMode,
          }),
      });
    },
    [openEntityFlyout, openEntityGraphView, origin, scopeId]
  );
};
