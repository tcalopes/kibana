/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useCallback } from 'react';
import type { FlyoutOrigin, GraphEntryPoint } from '../../../../../common/lib/telemetry';
import { useFlyoutApi } from '../../../../../flyout_v2/use_flyout_api';

export const MAX_GRAPH_ENTITIES = 100;

interface UseOpenEntitiesInGraphParams {
  scopeId: string;
  origin: Extract<FlyoutOrigin, 'entity_analytics_overview' | 'entities_table'>;
}

interface OpenEntitiesInGraphParams {
  entityIds: readonly string[];
  label: string;
  entryPoint: GraphEntryPoint;
  originatingEntity?: { entityType?: string };
}

export const useOpenEntitiesInGraph = ({ scopeId, origin }: UseOpenEntitiesInGraphParams) => {
  const { openEntityFlyout, openEntityGraphView } = useFlyoutApi();

  return useCallback(
    ({ entityIds, label, entryPoint, originatingEntity }: OpenEntitiesInGraphParams) => {
      const ids = [...new Set(entityIds)].slice(0, MAX_GRAPH_ENTITIES);
      const [firstId] = ids;
      if (!firstId) return;

      openEntityGraphView({
        entityIds: ids,
        label,
        scopeId,
        entryPoint,
        onShowOriginatingEntity:
          originatingEntity && ids.length === 1
            ? () =>
                openEntityFlyout({
                  engineType: originatingEntity.entityType,
                  entityId: firstId,
                  entityName: label,
                  scopeId,
                  origin,
                })
            : undefined,
        onShowEntity: ({ engineType, entityId: shownId, entityName }) =>
          openEntityFlyout({ engineType, entityId: shownId, entityName, scopeId, origin }),
      });
    },
    [openEntityFlyout, openEntityGraphView, origin, scopeId]
  );
};
