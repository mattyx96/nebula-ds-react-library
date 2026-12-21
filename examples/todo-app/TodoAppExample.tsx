import { useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Dialog,
  FlashProvider,
  Grid,
  GridItem,
  Horizon,
  IconButton,
  Input,
  Panel,
  PanelActionGroup,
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
  BellIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  ListBulletIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';

type Priority = 'low' | 'normal' | 'critical';
type FilterMode = 'all' | 'active' | 'done';

interface TaskItem {
  id: string;
  title: string;
  priority: Priority;
  sector: string;
  done: boolean;
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Calibrate subspace transceiver array',
    priority: 'critical',
    sector: 'Engineering',
    done: false,
  },
  {
    id: 't-2',
    title: 'Verify orbital burn telemetry for Sector 001',
    priority: 'normal',
    sector: 'Navigation',
    done: false,
  },
  {
    id: 't-3',
    title: 'Archive sensor logs from Deep Space Buoy 4',
    priority: 'low',
    sector: 'Operations',
    done: true,
  },
];

const PRIORITY_ITEMS = [
  { label: 'Low', value: 'low' },
  { label: 'Normal', value: 'normal' },
  { label: 'Critical', value: 'critical' },
];

const SECTOR_ITEMS = [
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Navigation', value: 'Navigation' },
  { label: 'Operations', value: 'Operations' },
];

const TodoApp = () => {
  const { theme, setTheme } = useTheme();
  const { flash } = useFlash();
  const toast = useToast();

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<string[]>(['normal']);
  const [newSector, setNewSector] = useState<string[]>(['Engineering']);
  const [submitted, setSubmitted] = useState(false);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [search, setSearch] = useState('');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(25);

  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<string[]>(['normal']);

  const titleError =
    submitted && newTitle.trim().length === 0 ? ['Task title is required'] : undefined;

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const active = total - done;
    const critical = tasks.filter((t) => !t.done && t.priority === 'critical').length;
    return { total, done, active, critical };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'active' && task.done) return false;
      if (filter === 'done' && !task.done) return false;
      if (hideCompleted && task.done) return false;
      if (criticalOnly && task.priority !== 'critical') return false;
      if (q && !task.title.toLowerCase().includes(q) && !task.sector.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, hideCompleted, criticalOnly, search]);

  const addTask = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const trimmed = newTitle.trim();
    if (!trimmed) {
      flash('error');
      toast.error({
        title: 'Cannot add task',
        description: 'Enter a task title before submitting.',
      });
      return;
    }

    const priority = (newPriority[0] ?? 'normal') as Priority;
    const sector = newSector[0] ?? 'Engineering';
    const created: TaskItem = {
      id: `t-${Date.now()}`,
      title: trimmed,
      priority,
      sector,
      done: false,
    };

    setTasks((prev) => [created, ...prev]);
    setNewTitle('');
    setSubmitted(false);
    flash('success');
    toast.success({
      title: 'Task queued',
      description: `${trimmed} (${priority.toUpperCase()}) added to ${sector}.`,
    });
  };

  const toggleTask = (id: string, checked: boolean) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: checked } : t)));
  };

  const deleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (target) {
      toast.info({ title: 'Task removed', description: target.title });
    }
  };

  const clearCompleted = () => {
    if (stats.done === 0) {
      toast.info({ title: 'Nothing to clear', description: 'No completed tasks in the queue.' });
      return;
    }
    const cleared = stats.done;
    setTasks((prev) => prev.filter((t) => !t.done));
    flash('success');
    toast.success({
      title: 'Queue trimmed',
      description: `Cleared ${cleared} completed ${cleared === 1 ? 'task' : 'tasks'}.`,
    });
  };

  const openEdit = (task: TaskItem) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditPriority([task.priority]);
  };

  const saveEdit = () => {
    if (!editingTask) return;
    const trimmed = editTitle.trim();
    if (!trimmed) {
      flash('error');
      toast.error({ title: 'Invalid title', description: 'Task title cannot be empty.' });
      return;
    }
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editingTask.id
          ? { ...t, title: trimmed, priority: (editPriority[0] ?? t.priority) as Priority }
          : t
      )
    );
    setEditingTask(null);
    flash('success');
    toast.success({ title: 'Task updated', description: trimmed });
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
          title="Mission Tasks"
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
                  id: 'alerts',
                  label: 'Notifications',
                  icon: <BellIcon />,
                  iconOnly: true,
                  variant: 'outlined',
                  onClick: () =>
                    toast.info({
                      title: `${stats.critical} critical tasks`,
                      description: `${stats.active} active, ${stats.done} completed.`,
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
                  label: 'All tasks',
                  icon: <ListBulletIcon />,
                  iconOnly: true,
                  variant: filter === 'all' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('all'),
                },
                {
                  id: 'critical',
                  label: 'Toggle critical filter',
                  icon: <ExclamationTriangleIcon />,
                  iconOnly: true,
                  variant: criticalOnly ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setCriticalOnly((prev) => !prev),
                },
                {
                  id: 'done',
                  label: 'Completed tasks',
                  icon: <CheckCircleIcon />,
                  iconOnly: true,
                  variant: filter === 'done' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('done'),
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
                  label: 'Reset demo',
                  variant: 'standard',
                  onClick: () => {
                    setTasks(INITIAL_TASKS);
                    setFilter('all');
                    setSearch('');
                    setCriticalOnly(false);
                    setHideCompleted(false);
                    toast.info({ title: 'Demo reset', description: 'Restored initial mission tasks.' });
                  },
                },
                {
                  id: 'clear-done',
                  label: `Clear completed (${stats.done})`,
                  variant: 'outlined',
                  onClick: clearCompleted,
                },
              ]}
            />
          }
        >
          <Grid columns={{ base: 1, md: 12 }} gap={6} fullHeight>
            <GridItem colSpan={{ base: 1, md: 8 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)' }}>
                <Panel title="New Task">
                  <form
                    onSubmit={addTask}
                    style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}
                  >
                    <Input
                      label="Task title"
                      placeholder="e.g. Inspect starboard thruster manifold"
                      isRequired
                      fullWidth
                      clearable
                      value={newTitle}
                      onChange={(event) => setNewTitle(event.target.value)}
                      onClear={() => setNewTitle('')}
                      errors={titleError}
                      action={
                        <Button
                          type="submit"
                          variant="filled"
                          size="M"
                          rounded="R"
                          rightIcon={<PlusIcon />}
                          text="Add"
                        />
                      }
                    />
                    <Grid columns={{ base: 1, sm: 2 }} gap={4}>
                      <Select
                        label="Priority"
                        variant="standard"
                        indicator={<ChevronDownIcon width={16} height={16} />}
                        items={PRIORITY_ITEMS}
                        value={newPriority}
                        onValueChange={setNewPriority}
                      />
                      <Select
                        label="Department"
                        variant="standard"
                        indicator={<ChevronDownIcon width={16} height={16} />}
                        items={SECTOR_ITEMS}
                        value={newSector}
                        onValueChange={setNewSector}
                      />
                    </Grid>
                  </form>
                </Panel>

                <Panel title="Task Queue">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                    <Grid columns={{ base: 1, sm: 2 }} gap={4} align="end">
                      <SegmentedControl
                        label="Queue filter"
                        value={filter}
                        onValueChange={(value) => setFilter(value as FilterMode)}
                        options={[
                          { value: 'all', label: `All (${stats.total})` },
                          { value: 'active', label: `Active (${stats.active})` },
                          { value: 'done', label: `Done (${stats.done})` },
                        ]}
                      />
                      <Input
                        label="Search queue"
                        placeholder="Filter by title or sector..."
                        fullWidth
                        clearable
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onClear={() => setSearch('')}
                      />
                    </Grid>

                    {visibleTasks.length === 0 ? (
                      <Panel flat surface="subtle">
                        <Text component="span" variant="caption">
                          QUEUE EMPTY
                        </Text>
                        <Text component="p" variant="body3">
                          No tasks match the current filter. Adjust the filter or add a new task above.
                        </Text>
                      </Panel>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-3)' }}>
                        {visibleTasks.map((task) => (
                          <Panel key={task.id} flat surface="subtle">
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 'var(--nb-3)',
                                flexWrap: 'wrap',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nb-3)', minWidth: 0, flex: 1 }}>
                                <Checkbox
                                  checked={task.done}
                                  onCheckedChange={(checked) => toggleTask(task.id, checked === true)}
                                  aria-label={`Mark ${task.title} as ${task.done ? 'active' : 'completed'}`}
                                />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-1)', minWidth: 0 }}>
                                  <Text
                                    component="span"
                                    variant="body2"
                                    style={{
                                      textDecoration: task.done ? 'line-through' : 'none',
                                      opacity: task.done ? 0.6 : 1,
                                    }}
                                  >
                                    {task.title}
                                  </Text>
                                  <Text
                                    component="span"
                                    variant="caption"
                                    style={{ color: 'var(--nb-background-contrast-primary-200)' }}
                                  >
                                    {task.sector.toUpperCase()} · {task.priority.toUpperCase()}
                                  </Text>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nb-1)' }}>
                                <IconButton
                                  size="S"
                                  variant="text"
                                  rounded="Default"
                                  icon={<PencilSquareIcon />}
                                  aria-label={`Edit ${task.title}`}
                                  onClick={() => openEdit(task)}
                                />
                                <IconButton
                                  size="S"
                                  variant="text"
                                  rounded="R"
                                  icon={<TrashIcon />}
                                  aria-label={`Delete ${task.title}`}
                                  onClick={() => deleteTask(task.id)}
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

            <GridItem colSpan={{ base: 1, md: 4 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-5)' }}>
                <Panel title="Telemetry">
                  <Grid columns={2} gap={3}>
                    <Panel flat surface="subtle">
                      <Text component="span" variant="caption">
                        ACTIVE
                      </Text>
                      <Text component="p" variant="header4">
                        {stats.active}
                      </Text>
                    </Panel>
                    <Panel flat surface="subtle">
                      <Text component="span" variant="caption">
                        CRITICAL
                      </Text>
                      <Text
                        component="p"
                        variant="header4"
                        style={{ color: stats.critical > 0 ? 'var(--nb-primary-500)' : undefined }}
                      >
                        {stats.critical}
                      </Text>
                    </Panel>
                    <Panel flat surface="subtle">
                      <Text component="span" variant="caption">
                        COMPLETED
                      </Text>
                      <Text component="p" variant="header4">
                        {stats.done}
                      </Text>
                    </Panel>
                    <Panel flat surface="subtle">
                      <Text component="span" variant="caption">
                        TOTAL
                      </Text>
                      <Text component="p" variant="header4">
                        {stats.total}
                      </Text>
                    </Panel>
                  </Grid>
                </Panel>

                <Panel title="Focus Controls">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                    <Slider
                      label="Focus sprint"
                      value={focusMinutes}
                      onValueChange={setFocusMinutes}
                      min={10}
                      max={60}
                      step={5}
                      unit="m"
                    />
                    <Switch
                      label="Hide completed"
                      description="Keep finished tasks out of the active list"
                      checked={hideCompleted}
                      onCheckedChange={setHideCompleted}
                    />
                    <Switch
                      label="Critical only"
                      description="Surface high-priority directives"
                      checked={criticalOnly}
                      onCheckedChange={setCriticalOnly}
                    />
                  </div>
                </Panel>
              </div>
            </GridItem>
          </Grid>
        </Panel>
      </div>

      <Dialog
        open={Boolean(editingTask)}
        onOpenChange={(open) => {
          if (!open) setEditingTask(null);
        }}
        title="Edit Task"
        description="Update task title or priority."
        accentBorder
        footerActions={
          <div style={{ display: 'flex', gap: 'var(--nb-2)' }}>
            <Button
              variant="standard"
              size="S"
              rounded="Default"
              text="Cancel"
              onClick={() => setEditingTask(null)}
            />
            <Button
              variant="filled"
              size="S"
              rounded="R"
              text="Save"
              onClick={saveEdit}
            />
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
          <Input
            label="Task title"
            isRequired
            fullWidth
            value={editTitle}
            onChange={(event) => setEditTitle(event.target.value)}
          />
          <Select
            label="Priority"
            variant="standard"
            indicator={<ChevronDownIcon width={16} height={16} />}
            items={PRIORITY_ITEMS}
            value={editPriority}
            onValueChange={setEditPriority}
          />
        </div>
      </Dialog>
    </div>
  );
};

export function TodoAppExample() {
  return (
    <ThemeProvider theme="light" target="document">
      <FlashProvider>
        <ToastProvider>
          <TodoApp />
        </ToastProvider>
      </FlashProvider>
    </ThemeProvider>
  );
}
