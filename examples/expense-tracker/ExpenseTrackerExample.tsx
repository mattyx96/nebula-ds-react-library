import { useMemo, useState } from 'react';
import {
  Button,
  FlashProvider,
  Grid,
  GridItem,
  Horizon,
  IconButton,
  Input,
  Panel,
  PanelActionGroup,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Text,
  ThemeProvider,
  ToastProvider,
  useFlash,
  useTheme,
  useToast,
} from '../../index';
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  BellIcon,
  ChevronDownIcon,
  CreditCardIcon,
  PlusIcon,
  QueueListIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';

type EntryKind = 'expense' | 'income';
type LedgerFilter = 'all' | 'expense' | 'income';

interface LedgerEntry {
  id: string;
  title: string;
  amount: number;
  kind: EntryKind;
  category: string;
  timestamp: string;
}

const INITIAL_ENTRIES: LedgerEntry[] = [
  {
    id: 'e-1',
    title: 'Deuterium fuel cell top-off',
    amount: 640,
    kind: 'expense',
    category: 'Fuel',
    timestamp: 'TODAY · 09:15',
  },
  {
    id: 'e-2',
    title: 'Starbase 12 cargo stipend',
    amount: 1200,
    kind: 'income',
    category: 'Stipend',
    timestamp: 'YESTERDAY · 17:40',
  },
  {
    id: 'e-3',
    title: 'Hydroponics nutrient packs',
    amount: 215,
    kind: 'expense',
    category: 'Supplies',
    timestamp: 'YESTERDAY · 11:20',
  },
  {
    id: 'e-4',
    title: 'Orbital berth docking fee',
    amount: 320,
    kind: 'expense',
    category: 'Docking',
    timestamp: 'DEC 18 · 14:05',
  },
];

const CATEGORY_ITEMS = [
  { label: 'Fuel', value: 'Fuel' },
  { label: 'Supplies', value: 'Supplies' },
  { label: 'Docking', value: 'Docking' },
  { label: 'Rations', value: 'Rations' },
  { label: 'Stipend', value: 'Stipend' },
];

const CrewBudget = () => {
  const { theme, setTheme } = useTheme();
  const { flash } = useFlash();
  const toast = useToast();

  const [entries, setEntries] = useState<LedgerEntry[]>(INITIAL_ENTRIES);
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [kind, setKind] = useState<string | null>('expense');
  const [category, setCategory] = useState<string[]>(['Fuel']);
  const [submitted, setSubmitted] = useState(false);

  const [filter, setFilter] = useState<LedgerFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string[]>(['ALL']);
  const [monthlyCap, setMonthlyCap] = useState(2000);
  const [warnOver80, setWarnOver80] = useState(true);

  const parsedAmount = Number(amountInput);
  const titleError =
    submitted && title.trim().length === 0 ? ['Description is required'] : undefined;
  const amountError =
    submitted && (!Number.isFinite(parsedAmount) || parsedAmount <= 0)
      ? ['Enter an amount greater than 0']
      : undefined;

  const totals = useMemo(() => {
    const spent = entries
      .filter((e) => e.kind === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
    const credits = entries
      .filter((e) => e.kind === 'income')
      .reduce((sum, e) => sum + e.amount, 0);
    const remaining = monthlyCap + credits - spent;
    const utilization = monthlyCap > 0 ? Math.round((spent / monthlyCap) * 100) : 0;
    return { spent, credits, remaining, utilization };
  }, [entries, monthlyCap]);

  const visibleEntries = useMemo(() => {
    const cat = categoryFilter[0] ?? 'ALL';
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.kind !== filter) return false;
      if (cat !== 'ALL' && entry.category !== cat) return false;
      return true;
    });
  }, [entries, filter, categoryFilter]);

  const recordEntry = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);

    const trimmed = title.trim();
    if (!trimmed || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      flash('error');
      toast.error({
        title: 'Invalid entry',
        description: 'Provide a description and a positive credit amount.',
      });
      return;
    }

    const entryKind = (kind ?? 'expense') as EntryKind;
    const selectedCategory = category[0] ?? 'Fuel';
    const nextSpent = entryKind === 'expense' ? totals.spent + parsedAmount : totals.spent;

    const created: LedgerEntry = {
      id: `e-${Date.now()}`,
      title: trimmed,
      amount: Math.round(parsedAmount * 100) / 100,
      kind: entryKind,
      category: selectedCategory,
      timestamp: 'JUST NOW',
    };

    setEntries((prev) => [created, ...prev]);
    setTitle('');
    setAmountInput('');
    setSubmitted(false);
    flash('success');

    if (warnOver80 && entryKind === 'expense' && nextSpent >= monthlyCap * 0.8) {
      toast.warning({
        title: 'Budget threshold reached',
        description: `Spending is at ${Math.round((nextSpent / monthlyCap) * 100)}% of your ${monthlyCap} cr cap.`,
      });
      return;
    }

    toast.success({
      title: entryKind === 'expense' ? 'Expense recorded' : 'Credit logged',
      description: `${trimmed} · ${created.amount} cr (${selectedCategory})`,
    });
  };

  const removeEntry = (id: string) => {
    const target = entries.find((e) => e.id === id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (target) {
      toast.info({ title: 'Entry removed', description: target.title });
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.16,
          overflow: 'hidden',
        }}
      >
        <Horizon mode="orbital" aria-hidden="true" />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <Panel
          surface="elevated"
          title="Crew Budget"
          style={{ height: 'min(760px, calc(100dvh - 48px))' }}
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'theme',
                  label: theme === 'light' ? 'Dark' : 'Light',
                  onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
                },
                {
                  id: 'status',
                  label: 'Budget summary',
                  icon: <BellIcon />,
                  iconOnly: true,
                  variant: 'outlined',
                  onClick: () =>
                    toast.info({
                      title: `${totals.utilization}% of monthly cap used`,
                      description: `${totals.spent} cr spent · ${totals.credits} cr credited.`,
                    }),
                },
              ]}
            />
          }
          leftSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[
                {
                  id: 'all',
                  label: 'All entries',
                  icon: <QueueListIcon />,
                  iconOnly: true,
                  variant: filter === 'all' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('all'),
                },
                {
                  id: 'expenses',
                  label: 'Expenses only',
                  icon: <CreditCardIcon />,
                  iconOnly: true,
                  variant: filter === 'expense' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('expense'),
                },
                {
                  id: 'credits',
                  label: 'Credits only',
                  icon: <BanknotesIcon />,
                  iconOnly: true,
                  variant: filter === 'income' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('income'),
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              compactMax={2}
              items={[
                {
                  id: 'reset',
                  label: 'Reset ledger',
                  variant: 'standard',
                  onClick: () => {
                    setEntries(INITIAL_ENTRIES);
                    setFilter('all');
                    setCategoryFilter(['ALL']);
                    setMonthlyCap(2000);
                    toast.info({ title: 'Ledger reset', description: 'Restored sample transactions.' });
                  },
                },
                {
                  id: 'export',
                  label: 'Export summary',
                  icon: <ArrowDownTrayIcon />,
                  variant: 'outlined',
                  onClick: () =>
                    toast.success({
                      title: 'Ledger snapshot ready',
                      description: `${entries.length} entries (${totals.spent} cr spent, ${totals.remaining} cr remaining).`,
                    }),
                },
              ]}
            />
          }
        >
          <Grid columns={{ base: 1, md: 12 }} gap={6} fullHeight>
            <GridItem colSpan={{ base: 1, md: 5 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)' }}>
                <Panel title="Log Transaction">
                  <form
                    onSubmit={recordEntry}
                    style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}
                  >
                    <Input
                      label="Description"
                      placeholder="e.g. Coolant canister refill"
                      isRequired
                      fullWidth
                      clearable
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      onClear={() => setTitle('')}
                      errors={titleError}
                    />
                    <Grid columns={{ base: 1, sm: 2 }} gap={4}>
                      <Input
                        label="Amount (cr)"
                        type="number"
                        placeholder="150"
                        isRequired
                        fullWidth
                        value={amountInput}
                        onChange={(event) => setAmountInput(event.target.value)}
                        errors={amountError}
                      />
                      <Select
                        label="Category"
                        variant="standard"
                        indicator={<ChevronDownIcon width={16} height={16} />}
                        items={CATEGORY_ITEMS}
                        value={category}
                        onValueChange={setCategory}
                      />
                    </Grid>
                    <RadioGroup
                      label="Entry type"
                      orientation="horizontal"
                      value={kind}
                      onValueChange={setKind}
                      items={[
                        { value: 'expense', label: 'Expense' },
                        { value: 'income', label: 'Credit' },
                      ]}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        type="submit"
                        variant="filled"
                        size="M"
                        rounded="R"
                        rightIcon={<PlusIcon />}
                        text="Record entry"
                      />
                    </div>
                  </form>
                </Panel>

                <Panel title="Budget Guardrails">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                    <Slider
                      label="Monthly cap"
                      value={monthlyCap}
                      onValueChange={setMonthlyCap}
                      min={500}
                      max={5000}
                      step={100}
                      unit=" cr"
                    />
                    <Switch
                      label="80% cap warning"
                      description="Trigger a warning toast when spending passes 80% of monthly cap"
                      checked={warnOver80}
                      onCheckedChange={setWarnOver80}
                    />
                  </div>
                </Panel>
              </div>
            </GridItem>

            <GridItem colSpan={{ base: 1, md: 7 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)' }}>
                <Grid columns={{ base: 1, sm: 3 }} gap={4}>
                  <Panel flat surface="subtle">
                    <Text component="span" variant="caption">
                      SPENT ({totals.utilization}%)
                    </Text>
                    <Text component="p" variant="header4">
                      {totals.spent} cr
                    </Text>
                  </Panel>
                  <Panel flat surface="subtle">
                    <Text component="span" variant="caption">
                      CREDITS
                    </Text>
                    <Text component="p" variant="header4">
                      +{totals.credits} cr
                    </Text>
                  </Panel>
                  <Panel flat surface="subtle">
                    <Text component="span" variant="caption">
                      REMAINING
                    </Text>
                    <Text
                      component="p"
                      variant="header4"
                      style={{ color: totals.remaining < 0 ? 'var(--nb-primary-500)' : undefined }}
                    >
                      {totals.remaining} cr
                    </Text>
                  </Panel>
                </Grid>

                <Panel title="Ledger">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                    <Grid columns={{ base: 1, sm: 2 }} gap={4} align="end">
                      <SegmentedControl
                        label="Filter"
                        value={filter}
                        onValueChange={(value) => setFilter(value as LedgerFilter)}
                        options={[
                          { value: 'all', label: 'All' },
                          { value: 'expense', label: 'Expenses' },
                          { value: 'income', label: 'Credits' },
                        ]}
                      />
                      <Select
                        label="Category"
                        variant="standard"
                        indicator={<ChevronDownIcon width={16} height={16} />}
                        items={[{ label: 'All categories', value: 'ALL' }, ...CATEGORY_ITEMS]}
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                      />
                    </Grid>

                    {visibleEntries.length === 0 ? (
                      <Panel flat surface="subtle">
                        <Text component="span" variant="caption">
                          NO ENTRIES
                        </Text>
                        <Text component="p" variant="body3">
                          No transactions match this filter.
                        </Text>
                      </Panel>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-3)' }}>
                        {visibleEntries.map((entry) => (
                          <Panel key={entry.id} flat surface="subtle">
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 'var(--nb-3)',
                                flexWrap: 'wrap',
                              }}
                            >
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-1)' }}>
                                <Text component="span" variant="body2">
                                  {entry.title}
                                </Text>
                                <Text
                                  component="span"
                                  variant="caption"
                                  style={{ color: 'var(--nb-background-contrast-primary-200)' }}
                                >
                                  {entry.category.toUpperCase()} · {entry.timestamp}
                                </Text>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nb-3)' }}>
                                <Text
                                  component="span"
                                  variant="header6"
                                  style={{
                                    color:
                                      entry.kind === 'income'
                                        ? 'var(--nb-primary-500)'
                                        : undefined,
                                  }}
                                >
                                  {entry.kind === 'income' ? '+' : '-'}
                                  {entry.amount} cr
                                </Text>
                                <IconButton
                                  size="S"
                                  variant="text"
                                  rounded="R"
                                  icon={<TrashIcon />}
                                  aria-label={`Remove ${entry.title}`}
                                  onClick={() => removeEntry(entry.id)}
                                />
                              </div>
                            </div>
                          </Panel>
                        ))}
                      </div>
                    )}
                  </div>
                </Panel>
              </div>
            </GridItem>
          </Grid>
        </Panel>
      </div>
    </div>
  );
};

export function ExpenseTrackerExample() {
  return (
    <ThemeProvider theme="light" target="document">
      <FlashProvider>
        <ToastProvider>
          <CrewBudget />
        </ToastProvider>
      </FlashProvider>
    </ThemeProvider>
  );
}
