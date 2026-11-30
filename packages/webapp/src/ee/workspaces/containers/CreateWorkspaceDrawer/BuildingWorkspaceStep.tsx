import { ProgressBar, Intent } from '@blueprintjs/core';
import { css } from '@emotion/css';
import { x } from '@xstyled/emotion';
import React, { useEffect } from 'react';
import { FormattedMessage as T } from '@/components';
import { NS } from '@/constants/classes';
import { useWorkspaces } from '@/ee/workspaces/hooks/query';
import { useJob } from '@/hooks/query';
import { useIsDarkMode } from '@/hooks/useDarkMode';

interface BuildingWorkspaceStepProps {
  jobId?: string;
  organizationId?: string;
  onComplete: () => void;
}

export default function BuildingWorkspaceStep({
  jobId,
  organizationId,
  onComplete,
}: BuildingWorkspaceStepProps) {
  const isDarkMode = useIsDarkMode();

  const { data: jobState } = useJob(jobId, {
    refetchInterval: 2000,
    enabled: !!jobId,
  });
  const { data: workspaces } = useWorkspaces({
    refetchInterval: 2000,
    enabled: !!organizationId,
  });

  const jobRecord = jobState as
    | {
        isCompleted?: boolean;
        isFailed?: boolean;
        is_completed?: boolean;
        is_failed?: boolean;
      }
    | undefined;
  const isFailed = Boolean(jobRecord?.isFailed ?? jobRecord?.is_failed);
  const isJobCompleted = Boolean(
    jobRecord?.isCompleted ?? jobRecord?.is_completed,
  );
  const isWorkspaceReady = Boolean(
    workspaces?.find((workspace) => workspace.organizationId === organizationId)
      ?.isReady,
  );
  const isCompleted = isJobCompleted || isWorkspaceReady;

  useEffect(() => {
    if (isCompleted) {
      onComplete();
    }
  }, [isCompleted, onComplete]);

  const progressBarStyles = css`
    .${NS}-progress-bar {
      border-radius: 40px;
      display: block;
      height: 6px;
      overflow: hidden;
      position: relative;
      width: 80%;
      margin: 0 auto;

      .${NS}-progress-meter {
        background-color: #809cb3;
      }
    }
  `;

  if (isFailed) {
    return (
      <x.div textAlign="center" mt={35}>
        <x.h1
          fontSize={'22px'}
          fontWeight={500}
          color={isDarkMode ? 'rgba(255, 255, 255, 0.75)' : '#454c59'}
          mt={0}
          mb={'14px'}
        >
          <T id={'create_workspace.building.failed_title'} />
        </x.h1>
        <x.p
          w="70%"
          mx="auto"
          color={isDarkMode ? 'rgba(255, 255, 255, 0.7)' : '#2e4266'}
        >
          <T id={'create_workspace.building.failed_description'} />
        </x.p>
      </x.div>
    );
  }

  return (
    <x.div w="100%" maxW="700px" mx="auto" pt="80px">
      <x.div className={progressBarStyles}>
        <ProgressBar intent={Intent.NONE} />
      </x.div>

      <x.div textAlign="center" mt={26}>
        <x.h1
          fontSize={'18px'}
          fontWeight={500}
          color={isDarkMode ? 'rgba(255, 255, 255, 0.85)' : '#454c59'}
          mt={0}
          mb={'8px'}
        >
          <T id={'create_workspace.building.title'} />
        </x.h1>
        <x.p
          w="70%"
          mx="auto"
          color={isDarkMode ? 'rgba(255, 255, 255, 0.7)' : '#2e4266'}
        >
          <T id={'create_workspace.building.description'} />
        </x.p>
      </x.div>
    </x.div>
  );
}
