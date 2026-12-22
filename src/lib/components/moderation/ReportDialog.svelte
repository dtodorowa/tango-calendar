<script lang="ts">
  import Flag from '@lucide/svelte/icons/flag';
  import { enhance } from '$app/forms';
  import FormField from '$lib/components/dashboard/FormField.svelte';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import { REPORT_REASON_LIMIT } from '$lib/validation';

  type Props = {
    /** Outcome of the last submit. */
    reported?: boolean;
    error?: ErrorCode;
  };
  let { reported = false, error }: Props = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);

  let open = $state(false);
  let pending = $state(false);
</script>

<Button
  type="button"
  variant="ghost"
  class="h-10 gap-2 text-muted-foreground"
  onclick={() => (open = true)}
>
  <Flag />
  {m.report}
</Button>

<Dialog.Root bind:open>
  <Dialog.Content>
    <div class="flex flex-col gap-1">
      <Dialog.Title class="font-display text-step1">{m.reportTitle}</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground">
        {reported ? m.reportDone : m.reportIntro}
      </Dialog.Description>
    </div>

    {#if reported}
      <Button class="h-11 w-full sm:h-9 sm:w-auto sm:self-end" onclick={() => (open = false)}>
        {i18n.t.close}
      </Button>
    {:else}
      <form
        method="POST"
        action="?/report"
        use:enhance={() => {
          pending = true;
          return async ({ update }) => {
            await update({ reset: false });
            pending = false;
          };
        }}
        class="flex flex-col gap-4"
      >
        <FormField id="report-reason" label={m.reportReason} {error}>
          {#snippet children({ describedBy, invalid })}
            <textarea
              id="report-reason"
              name="reason"
              rows="4"
              required
              maxlength={REPORT_REASON_LIMIT}
              aria-describedby={describedBy}
              aria-invalid={invalid ? 'true' : undefined}
              class="field py-2"></textarea>
          {/snippet}
        </FormField>
        <!-- Bots fill in every field; people never see this one. -->
        <input
          name="website"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
          class="absolute -left-[9999px]"
        />
        <Button type="submit" class="h-11 w-full sm:h-9 sm:w-auto sm:self-end" disabled={pending}>
          {m.reportSend}
        </Button>
      </form>
    {/if}
  </Dialog.Content>
</Dialog.Root>
