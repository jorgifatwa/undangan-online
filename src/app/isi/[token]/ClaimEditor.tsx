"use client";

import { Editor, type EditorProps } from "@/app/(dashboard)/dashboard/undangan/[id]/edit/Editor";
import { isCoupleEvent } from "@/lib/event-types";

import { saveClaimStepAction } from "../actions";
import { ClaimConfirm } from "./ClaimConfirm";
import { ClaimNotice } from "./ClaimNotice";

/** Editor mode link khusus: bertahap + langkah konfirmasi. */
export function ClaimEditor({
  props,
  step,
  expiresAt,
  fromWebsite,
  loginEmail,
  defaultEmail,
}: {
  props: EditorProps;
  step: number;
  expiresAt: string;
  /** Pesanan website (isian sudah terisi saat memesan, foto belum). */
  fromWebsite: boolean;
  /** Email login yang sudah ada (pesanan website) — null = wajib diisi saat konfirmasi. */
  loginEmail: string | null;
  /** Email dari admin saat membuat link (diisi di awal). */
  defaultEmail: string;
}) {
  return (
    <Editor
      {...props}
      mode="claim"
      backHref={null}
      previewBase={`/akun/undangan/${props.id}/pratinjau`}
      steps={{ initial: step, onStep: (n) => void saveClaimStepAction(props.id, n) }}
      stepNotice={({ stepKey, goTo }) => (
        <ClaimNotice
          stepKey={stepKey}
          goTo={goTo}
          wedding={isCoupleEvent(props.eventType)}
          fromWebsite={fromWebsite}
        />
      )}
      finalStep={({ flushSave }) => (
        <ClaimConfirm
          invitationId={props.id}
          expiresAt={expiresAt}
          flushSave={flushSave}
          loginEmail={loginEmail}
          defaultEmail={defaultEmail}
        />
      )}
    />
  );
}
