import type {Meta, StoryObj} from '@storybook/react';
import {useState} from 'react';
import {ArrowPathIcon, ChevronDownIcon} from '@heroicons/react/24/solid';
import {Button} from '../../components/button/Button';
import {Input} from '../../components/input/Input';
import {Panel} from '../../components/panel/Panel';
import {ScoopedPanel} from '../../components/scoopedPanel/ScoopedPanel';
import {SegmentedControl} from '../../components/segmentedControl/SegmentedControl';
import {Select} from '../../components/select/Select';
import {Text} from '../../components/typography/Typography';

type Ship = {
  name: string;
  registry: string;
  class: string;
  active: boolean;
};

type StatusFilter = 'all' | 'active' | 'inactive';

const ships: Ship[] = [
  {name: 'USS Enterprise', registry: 'NCC-1701', class: 'Constitution', active: true},
  {name: 'USS Voyager', registry: 'NCC-74656', class: 'Intrepid', active: true},
  {name: 'USS Defiant', registry: 'NX-74205', class: 'Defiant', active: true},
  {name: 'USS Discovery', registry: 'NCC-1031', class: 'Crossfield', active: false},
  {name: 'USS Cerritos', registry: 'NCC-75567', class: 'California', active: false},
  {name: 'USS Farragut', registry: 'NCC-1647', class: 'Constitution', active: false},
];

const classes = [
  {value: 'Constitution', label: 'Constitution'},
  {value: 'Intrepid', label: 'Intrepid'},
  {value: 'Defiant', label: 'Defiant'},
  {value: 'Crossfield', label: 'Crossfield'},
  {value: 'California', label: 'California'},
];

const statusOptions = [
  {value: 'all', label: 'All'},
  {value: 'active', label: 'Active'},
  {value: 'inactive', label: 'Standby'},
];

const chevron = <ChevronDownIcon width={16} height={16} aria-hidden="true" />;

const FilterToolbar = () => {
  const [search, setSearch] = useState('');
  const [shipClass, setShipClass] = useState<string[]>([]);
  const [status, setStatus] = useState<StatusFilter>('all');

  const hasFilters = search.trim().length > 0 || shipClass.length > 0 || status !== 'all';

  const filtered = ships.filter((ship) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      query.length === 0 ||
      ship.name.toLowerCase().includes(query) ||
      ship.registry.toLowerCase().includes(query);
    const matchesClass = shipClass.length === 0 || shipClass.includes(ship.class);
    const matchesStatus =
      status === 'all' || (status === 'active' ? ship.active : !ship.active);
    return matchesSearch && matchesClass && matchesStatus;
  });

  const reset = () => {
    setSearch('');
    setShipClass([]);
    setStatus('all');
  };

  return (
    <div className="nb-recipe-col">
      <ScoopedPanel
        tabTitle={<Text component="span" variant="header5">Fleet Registry</Text>}
        badge={`${filtered.length} OF ${ships.length} SHIPS`}
        headerActions={
          <Button
            variant="standard"
            size="S"
            rounded="R"
            leftIcon={<ArrowPathIcon aria-hidden="true" />}
            text="Reset"
            onClick={reset}
            disabled={!hasFilters}
          />
        }
      >
        <div className="nb-recipe-fields">
          <Panel surface="default" outline="200">
            <div className="nb-recipe-fields">
              <Input
                label="Search"
                placeholder="Vessel name or registry…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                clearable
                onClear={() => setSearch('')}
                action={
                  <Button
                    size="M"
                    variant="standard"
                    rounded="R"
                    text="Clear"
                    onClick={() => setSearch('')}
                    disabled={search.length === 0}
                  />
                }
              />

              <div className="nb-recipe-filter-row">
                <Select
                  label="Ship class"
                  variant="standard"
                  placeholder="All classes"
                  indicator={chevron}
                  items={classes}
                  value={shipClass}
                  onValueChange={setShipClass}
                  className="nb-recipe-select-full"
                />
                <SegmentedControl
                  label="Status"
                  options={statusOptions}
                  value={status}
                  onValueChange={(next) => setStatus(next as StatusFilter)}
                />
              </div>
            </div>
          </Panel>

          <div className="nb-recipe-list">
            {filtered.map((ship) => (
              <div key={ship.registry} className="nb-recipe-list__item">
                <div>
                  <Text component="span" variant="body1">{ship.name}</Text>
                  <Text component="span" variant="body3" className="nb-recipe-list__sub">
                    {ship.registry} · {ship.class}
                  </Text>
                </div>
                <span
                  className={
                    ship.active
                      ? 'nb-recipe-status nb-recipe-status--active'
                      : 'nb-recipe-status'
                  }
                >
                  {ship.active ? 'Active' : 'Standby'}
                </span>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="nb-recipe-list__empty">
                <Text component="span" variant="body3">
                  No ships match the current filters.
                </Text>
              </div>
            )}
          </div>
        </div>
      </ScoopedPanel>
    </div>
  );
};

const meta = {
  title: 'Recipes/Filter Toolbar',
  component: FilterToolbar,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: {
      description: {
        component:
          'A sculpted search + filter console for a list. Houses a nested filter `Panel` (`surface="default"`) inside a `ScoopedPanel`, combining an LCARS stacked `clearable` `Input`, a `Select` (`variant="standard"`), and a `SegmentedControl` status filter — with a live result count badge and a top-right `Reset` button docked into `headerActions`.',
      },
    },
  },
} satisfies Meta<typeof FilterToolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <FilterToolbar />,
};
