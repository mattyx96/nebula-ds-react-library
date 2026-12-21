import {useState} from 'react';
import {ChevronDownIcon, PencilIcon, PlusIcon, TrashIcon} from '@heroicons/react/24/solid';
import {Select} from '../components/select/Select.tsx';
import {Dialog} from '../components/dialog/Dialog.tsx';
import {Sheet} from '../components/sheet/Sheet.tsx';
import {Button} from '../components/button/Button.tsx';
import {Text} from '../components/typography/Typography.tsx';
import {useFlash} from '../components/flash/flashContext.ts';
import {useToast} from '../components/toast/toastContext.ts';

const countries = [
  {label: 'Nigeria', value: 'NG'},
  {label: 'Japan', value: 'JP'},
  {label: 'Korea', value: 'KO'},
  {label: 'Kenya', value: 'KE'},
  {label: 'Italy', value: 'IT'},
  {label: 'United Kingdom', value: 'UK'},
  {label: 'Ghana', value: 'GH'},
];

const sheetItems = [
  {value: 'edit', text: 'Edit record', leftIcon: <PencilIcon width={16} height={16}/>},
  {value: 'duplicate', text: 'Duplicate', leftIcon: <PlusIcon width={16} height={16}/>},
  {value: 'sep', separator: true},
  {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
];

const chevron = <ChevronDownIcon width={16} height={16}/>;

export const SelectDialogPage = () => {
  const [selected, setSelected] = useState<string[]>(['IT']);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [lastSheetAction, setLastSheetAction] = useState('none');
  const {flash} = useFlash();
  const toast = useToast();

  return (
    <>
      <div className="nb-demo-page-header">
        <Text component="h1" variant="header2">
          Select, Dialog & Sheet
        </Text>
        <Text component="p" variant="body2" className="nb-demo-page-header__sub">
          Portal size scoping is now fixed for both Select and Sheet, dark-mode descriptions use
          readable contrast, and Dialog actions are wired to close + Flash/Toast feedback.
        </Text>
      </div>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header3" className="nb-demo-menu__title">
          Select — Sizes & States
        </Text>
        <div className="nb-demo-menu__row">
          <Select size="S" label="Size S" placeholder="Pick a country" indicator={chevron} items={countries}/>
          <Select size="M" label="Size M" placeholder="Pick a country" indicator={chevron} items={countries}/>
          <Select size="L" label="Size L" placeholder="Pick a country" indicator={chevron} items={countries}/>
        </div>
        <div className="nb-demo-menu__row" style={{marginTop: 'var(--nb-5)'}}>
          <Select
            label="Controlled"
            placeholder="Choose one"
            value={selected}
            onValueChange={setSelected}
            variant="outlined"
            indicator={chevron}
            items={countries}
          />
          <Select label="Multiple" multiple placeholder="Pick countries" variant="standard" indicator={chevron} items={countries}/>
          <Select label="Invalid" invalid placeholder="Has error" variant="outlined" indicator={chevron} items={countries}/>
          <Select label="Disabled" disabled placeholder="Disabled" variant="text" indicator={chevron} items={countries}/>
        </div>
        <Text component="p" variant="body3" style={{marginTop: 'var(--nb-3)'}}>
          Controlled value: {selected.join(', ') || 'none'}
        </Text>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header3" className="nb-demo-menu__title">
          Dialog
        </Text>
        <div className="nb-demo-menu__row">
          <Dialog
            text="Open dialog"
            title="Edit profile"
            description="Make changes to your vessel profile here."
            variant="filled"
            rounded="R"
            open={editOpen}
            onOpenChange={setEditOpen}
            footerActions={
              <div className="nb-panel__bay-row">
                <Button variant="standard" size="S" text="Cancel" onClick={() => setEditOpen(false)}/>
                <Button
                  variant="filled"
                  size="S"
                  rounded="R"
                  text="Save changes"
                  onClick={() => {
                    setEditOpen(false);
                    flash('success');
                    toast.success({title: 'Profile saved'});
                  }}
                />
              </div>
            }
          />

          <Dialog
            text="Confirm deletion"
            title="Confirm deletion"
            description="This action permanently deletes the mission log and cannot be undone."
            variant="outlined"
            role="alertdialog"
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            footerActions={
              <div className="nb-panel__bay-row">
                <Button variant="standard" size="S" text="Cancel" onClick={() => setConfirmOpen(false)}/>
                <Button
                  variant="filled"
                  size="S"
                  rounded="R"
                  text="Delete"
                  onClick={() => {
                    setConfirmOpen(false);
                    flash('error');
                    toast.error({title: 'Record deleted', description: 'Mission log purged.'});
                  }}
                />
              </div>
            }
          />
        </div>
      </section>

      <section className="nb-demo-menu__section">
        <Text component="h2" variant="header3" className="nb-demo-menu__title">
          Sheet (Standalone Bottom Drawer)
        </Text>
        <div className="nb-demo-menu__row">
          <Sheet
            size="S"
            variant="standard"
            text="Sheet S"
            title="Actions (Size S)"
            description="Choose a command from the bottom sheet."
            indicator={chevron}
            items={sheetItems}
            onSelect={(value) => {
              setLastSheetAction(value);
              toast.info({title: `Sheet action: ${value}`});
            }}
          />
          <Sheet
            size="M"
            variant="outlined"
            text="Sheet M"
            title="Actions (Size M)"
            description="Swipe down or press Escape to dismiss."
            indicator={chevron}
            items={sheetItems}
            onSelect={(value) => {
              setLastSheetAction(value);
              toast.info({title: `Sheet action: ${value}`});
            }}
          />
          <Sheet
            size="L"
            variant="filled"
            rounded="R"
            text="Sheet L"
            title="Actions (Size L)"
            description="Touch-friendly large items."
            indicator={chevron}
            items={sheetItems}
            onSelect={(value) => {
              setLastSheetAction(value);
              toast.info({title: `Sheet action: ${value}`});
            }}
          />
          <Text component="span" variant="body3">
            Last sheet action: {lastSheetAction}
          </Text>
        </div>
      </section>
    </>
  );
};
