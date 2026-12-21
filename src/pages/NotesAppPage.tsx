import { useMemo, useState } from 'react';
import {
  BookmarkIcon,
  ChevronDownIcon,
  DocumentDuplicateIcon,
  DocumentPlusIcon,
  FolderOpenIcon,
  TrashIcon,
} from '@heroicons/react/24/solid';
import { Button } from '../components/button/Button.tsx';
import { Dialog } from '../components/dialog/Dialog.tsx';
import { useFlash } from '../components/flash/flashContext.ts';
import { Grid, GridItem } from '../components/grid/Grid.tsx';
import { Horizon } from '../components/horizon/Horizon.tsx';
import { Input } from '../components/input/Input.tsx';
import { Panel, PanelActionGroup } from '../components/panel/Panel.tsx';
import { SegmentedControl } from '../components/segmentedControl/SegmentedControl.tsx';
import { Select } from '../components/select/Select.tsx';
import { Switch } from '../components/switch/Switch.tsx';
import { useTheme } from '../components/themeProvider/themeContext.ts';
import { useToast } from '../components/toast/toastContext.ts';
import { Text } from '../components/typography/Typography.tsx';
import { useBreakpoint } from '../hook/useBreakpoint.ts';

type NoteFilter = 'all' | 'pinned';

interface NoteItem {
  id: string;
  title: string;
  folder: string;
  pinned: boolean;
  updatedAt: string;
  body: string;
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'n-1',
    title: 'Warp core harmonic baseline',
    folder: 'Engineering',
    pinned: true,
    updatedAt: '09:42 UTC',
    body: 'Dilithium chamber resonance stabilized at 99.4% efficiency after manifold trim. Keep plasma injectors within nominal range during orbital approach.',
  },
  {
    id: 'n-2',
    title: 'Sector 001 survey checklist',
    folder: 'Science',
    pinned: false,
    updatedAt: 'YESTERDAY',
    body: '1. Calibrate long-range spectrometer.\n2. Log subspace buoy ping intervals.\n3. Cross-check gravimetric drift against Starbase 12 ephemeris.',
  },
  {
    id: 'n-3',
    title: 'Bridge shift handoff notes',
    folder: 'Bridge',
    pinned: true,
    updatedAt: 'DEC 18',
    body: 'All outer perimeter sensors green. Scheduled maintenance window for starboard thruster at 02:00 UTC.',
  },
];

const FOLDER_ITEMS = [
  { label: 'Bridge', value: 'Bridge' },
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Science', value: 'Science' },
  { label: 'Personal', value: 'Personal' },
];

/**
 * Real-world Notes Workspace example built on Nebula 2.0's App Shell template
 * (`Panel surface="elevated"` + `Grid` + `Menu` + `Dialog` + `Flash`/`Toast`).
 */
export const NotesAppPage = () => {
  const { theme, setTheme } = useTheme();
  const { flash } = useFlash();
  const toast = useToast();
  const { isMobile } = useBreakpoint();

  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_NOTES[0].id);
  const [filter, setFilter] = useState<NoteFilter>('all');
  const [search, setSearch] = useState('');

  const activeNote = notes.find((n) => n.id === selectedId) ?? notes[0] ?? null;

  const [draftTitle, setDraftTitle] = useState(activeNote?.title ?? '');
  const [draftFolder, setDraftFolder] = useState<string[]>([activeNote?.folder ?? 'Engineering']);
  const [draftPinned, setDraftPinned] = useState(activeNote?.pinned ?? false);
  const [draftBody, setDraftBody] = useState(activeNote?.body ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const selectNote = (note: NoteItem) => {
    setSelectedId(note.id);
    setDraftTitle(note.title);
    setDraftFolder([note.folder]);
    setDraftPinned(note.pinned);
    setDraftBody(note.body);
    setSubmitted(false);
  };

  const createNote = () => {
    const created: NoteItem = {
      id: `n-${Date.now()}`,
      title: 'Untitled log',
      folder: 'Personal',
      pinned: false,
      updatedAt: 'JUST NOW',
      body: '',
    };
    setNotes((prev) => [created, ...prev]);
    selectNote(created);
    toast.info({ title: 'New log created', description: 'Edit the title and body, then save.' });
  };

  const duplicateActive = () => {
    if (!activeNote) return;
    const copy: NoteItem = {
      ...activeNote,
      id: `n-${Date.now()}`,
      title: `${activeNote.title} (Copy)`,
      updatedAt: 'JUST NOW',
    };
    setNotes((prev) => [copy, ...prev]);
    selectNote(copy);
    flash('success');
    toast.success({ title: 'Log duplicated', description: copy.title });
  };

  const saveActive = () => {
    if (!activeNote) return;
    setSubmitted(true);
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      flash('error');
      toast.error({ title: 'Cannot save log', description: 'Log title is required.' });
      return;
    }
    const nextFolder = draftFolder[0] ?? 'Personal';
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? {
              ...n,
              title: trimmed,
              folder: nextFolder,
              pinned: draftPinned,
              body: draftBody,
              updatedAt: 'JUST NOW',
            }
          : n
      )
    );
    setSubmitted(false);
    flash('success');
    toast.success({ title: 'Log saved', description: `${trimmed} (${nextFolder})` });
  };

  const confirmDelete = () => {
    if (!activeNote) return;
    const removedTitle = activeNote.title;
    const remaining = notes.filter((n) => n.id !== activeNote.id);
    setNotes(remaining);
    setDeleteDialogOpen(false);
    if (remaining.length > 0) {
      selectNote(remaining[0]);
    } else {
      setDraftTitle('');
      setDraftBody('');
    }
    flash('success');
    toast.info({ title: 'Log deleted', description: removedTitle });
  };

  const visibleNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (filter === 'pinned' && !n.pinned) return false;
        if (
          q &&
          !n.title.toLowerCase().includes(q) &&
          !n.body.toLowerCase().includes(q) &&
          !n.folder.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, filter, search]);

  const titleError =
    submitted && draftTitle.trim().length === 0 ? ['Log title is required'] : undefined;

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <Horizon mode="orbital" backdrop />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Panel
          surface="elevated"
          outline={isMobile ? '50' : undefined}
          title="Subspace Notes"
          style={isMobile ? undefined : { flex: 1, minHeight: 0 }}
          headerActions={
            <PanelActionGroup
              overflowLabel="Workspace actions"
              overflowTitle="Workspace actions"
              items={[
                {
                  id: 'theme',
                  label: theme === 'light' ? 'Dark' : 'Light',
                  variant: 'standard',
                  onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
                },
                {
                  id: 'new-log',
                  label: 'New log',
                  icon: <DocumentPlusIcon />,
                  variant: 'outlined',
                  onClick: createNote,
                },
              ]}
              overflowItems={[
                {
                  id: 'duplicate',
                  label: 'Duplicate active log',
                  icon: <DocumentDuplicateIcon />,
                  disabled: !activeNote,
                  onClick: duplicateActive,
                },
                {
                  id: 'reset',
                  label: 'Restore sample logs',
                  onClick: () => {
                    setNotes(INITIAL_NOTES);
                    selectNote(INITIAL_NOTES[0]);
                    toast.info({ title: 'Logs restored' });
                  },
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
                  label: 'All logs',
                  icon: <FolderOpenIcon />,
                  iconOnly: true,
                  variant: filter === 'all' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('all'),
                },
                {
                  id: 'pinned',
                  label: 'Pinned logs',
                  icon: <BookmarkIcon />,
                  iconOnly: true,
                  variant: filter === 'pinned' ? 'outlined' : 'standard',
                  rounded: 'L',
                  onClick: () => setFilter('pinned'),
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'delete',
                  label: 'Delete log',
                  icon: <TrashIcon />,
                  variant: 'outlined',
                  onClick: () => {
                    if (!activeNote) return;
                    setDeleteDialogOpen(true);
                  },
                },
                {
                  id: 'save',
                  label: 'Save log',
                  variant: 'filled',
                  onClick: saveActive,
                },
              ]}
            />
          }
        >
          <Grid columns={{ base: 1, md: 12 }} fullHeight>
            <GridItem colSpan={{ base: 1, md: 4 }}>
              <Panel title="Directory" style={{ height: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                  <Input
                    label="Search logs"
                    placeholder="Title, folder, or text..."
                    fullWidth
                    clearable
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onClear={() => setSearch('')}
                  />
                  <SegmentedControl
                    label="Show"
                    value={filter}
                    onValueChange={(value) => setFilter(value as NoteFilter)}
                    options={[
                      { value: 'all', label: `All (${notes.length})` },
                      { value: 'pinned', label: `Pinned (${notes.filter((n) => n.pinned).length})` },
                    ]}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-2)' }}>
                    {visibleNotes.length === 0 ? (
                      <Panel flat surface="subtle">
                        <Text component="span" variant="caption">
                          NO MATCHING LOGS
                        </Text>
                        <Text component="p" variant="body3">
                          Clear your search or create a new log.
                        </Text>
                      </Panel>
                    ) : (
                      visibleNotes.map((note) => {
                        const isSelected = activeNote?.id === note.id;
                        return (
                          <Panel
                            key={note.id}
                            flat
                            interactive
                            size="S"
                            surface={isSelected ? 'default' : 'subtle'}
                            aria-pressed={isSelected}
                            onClick={() => selectNote(note)}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 'var(--nb-2)',
                              }}
                            >
                              <Text component="span" variant="header6">
                                {note.title}
                              </Text>
                              {note.pinned && (
                                <BookmarkIcon
                                  width={16}
                                  height={16}
                                  aria-label="Pinned log"
                                  style={{ color: 'var(--nb-primary-500)', flexShrink: 0 }}
                                />
                              )}
                            </div>
                            <Text
                              component="span"
                              variant="caption"
                              style={{ color: 'var(--nb-background-contrast-primary-200)' }}
                            >
                              {note.folder.toUpperCase()} · {note.updatedAt}
                            </Text>
                          </Panel>
                        );
                      })
                    )}
                  </div>
                </div>
              </Panel>
            </GridItem>

            <GridItem colSpan={{ base: 1, md: 8 }}>
              {activeNote ? (
                <Panel title="Log Editor" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-4)' }}>
                    <Input
                      label="Log title"
                      isRequired
                      fullWidth
                      value={draftTitle}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      errors={titleError}
                    />
                    <Grid columns={{ base: 1, sm: 2 }} gap={4} align="center">
                      <Select
                        label="Folder"
                        variant="standard"
                        indicator={<ChevronDownIcon width={16} height={16} />}
                        items={FOLDER_ITEMS}
                        value={draftFolder}
                        onValueChange={setDraftFolder}
                      />
                      <Switch
                        label="Pin log"
                        description="Keep at the top of the directory"
                        checked={draftPinned}
                        onCheckedChange={setDraftPinned}
                      />
                    </Grid>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nb-2)' }}>
                      <Text component="label" htmlFor="nb-note-body" variant="body4">
                        Entry content
                      </Text>
                      <textarea
                        id="nb-note-body"
                        rows={10}
                        value={draftBody}
                        onChange={(event) => setDraftBody(event.target.value)}
                        placeholder="Write mission notes, telemetry observations, or checklists..."
                        style={{
                          width: '100%',
                          minHeight: '220px',
                          padding: 'var(--nb-4)',
                          borderRadius: 'var(--nb-border-radius-20)',
                          border: 'var(--nb-border-1) solid var(--nb-background-accent-200)',
                          backgroundColor: 'var(--nb-background-secondary-default)',
                          color: 'var(--nb-background-contrast-primary-500)',
                          fontFamily: 'inherit',
                          fontSize: 'var(--nb-font-size-4)',
                          lineHeight: 1.5,
                          resize: 'vertical',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>
                </Panel>
              ) : (
                <Panel flat surface="subtle">
                  <Text component="span" variant="caption">
                    NO LOG SELECTED
                  </Text>
                  <Text component="p" variant="body3">
                    Create a new log from the header to start writing.
                  </Text>
                </Panel>
              )}
            </GridItem>
          </Grid>
        </Panel>
      </div>

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        role="alertdialog"
        title="Delete Log"
        description={`Remove "${activeNote?.title ?? ''}" from Subspace Notes? This cannot be undone.`}
        accentBorder
        footerActions={
          <div style={{ display: 'flex', gap: 'var(--nb-2)' }}>
            <Button
              variant="standard"
              size="S"
              rounded="Default"
              text="Cancel"
              onClick={() => setDeleteDialogOpen(false)}
            />
            <Button
              variant="filled"
              size="S"
              rounded="R"
              text="Delete"
              onClick={confirmDelete}
            />
          </div>
        }
      />
    </div>
  );
};
