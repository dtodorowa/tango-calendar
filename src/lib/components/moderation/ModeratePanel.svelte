<script lang="ts">
  import { enhance } from '$app/forms';
  import FormField from '$lib/components/dashboard/FormField.svelte';
  import { Button } from '$lib/components/ui/button';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import { HIDE_REASON_LIMIT } from '$lib/validation';

  type Props = {
    /** Null while the event is visible. */
    hiddenReason: string | null;
    /** What was typed, after a failed attempt. */
    reason?: string;
    error?: ErrorCode;
    done?: 'hidden' | 'restored';
    /** Undefined when emails are turned off. */
    emailed?: boolean;
  };
  let { hiddenReason, reason = '', error, done, emailed }: Props = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);
</script>

{#if done}
  <p class="rounded-lg bg-cat-workshop px-4 py-3 text-sm text-cat-workshop-strong" role="status">
    {done === 'hidden' ? m.hiddenDone : m.restoredDone}
    {#if emailed}{m.emailSent}{/if}
  </p>
  {#if emailed === false}
    <p class="rounded-lg bg-sand px-4 py-3 text-sm text-sand-foreground" role="alert">
      {m.emailFailed}
    </p>
  {/if}
{/if}

<section class="surface flex flex-col gap-4 p-5">
  {#if hiddenReason}
    <div class="flex flex-col gap-1">
      <h2 class="font-display text-step1">{m.restoreTitle}</h2>
      <p class="text-sm break-words whitespace-pre-line text-muted-foreground">
        {m.reason}: {hiddenReason}
      </p>
    </div>
    <form method="POST" action="?/restore" use:enhance class="flex flex-col gap-3">
      {#if error}
        <p class="text-sm text-destructive" role="alert">{i18n.d.errors[error]}</p>
      {/if}
      <Button type="submit" class="h-11 w-full sm:h-10 sm:w-auto sm:self-start">{m.restore}</Button>
    </form>
  {:else}
    <div class="flex flex-col gap-1">
      <h2 class="font-display text-step1">{m.hideTitle}</h2>
      <p class="text-sm text-muted-foreground">{m.hideHint}</p>
    </div>
    <form method="POST" action="?/hide" use:enhance class="flex flex-col gap-3">
      <FormField id="hide-reason" label={m.hideReason} hint={m.hideReasonHint} {error}>
        {#snippet children({ describedBy, invalid })}
          <textarea
            id="hide-reason"
            name="reason"
            rows="3"
            required
            maxlength={HIDE_REASON_LIMIT}
            value={reason}
            aria-describedby={describedBy}
            aria-invalid={invalid ? 'true' : undefined}
            class="field py-2"></textarea>
        {/snippet}
      </FormField>
      <Button
        type="submit"
        variant="destructive"
        class="h-11 w-full sm:h-10 sm:w-auto sm:self-start"
      >
        {m.hide}
      </Button>
    </form>
  {/if}
</section>
