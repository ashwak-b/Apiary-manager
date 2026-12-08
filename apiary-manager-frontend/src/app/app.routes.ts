import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { NotFound } from './components/not-found/not-found';
import { BeekeeperList } from './components/beekeeper/beekeeper-list/beekeeper-list';
import { BeekeeperForm } from './components/beekeeper/beekeeper-form/beekeeper-form';
import { BeekeeperDetails } from './components/beekeeper/beekeeper-details/beekeeper-details';
import { FloraList } from './components/flora/flora-list/flora-list';
import { FloraForm } from './components/flora/flora-form/flora-form';
import { FloraDetails } from './components/flora/flora-details/flora-details';
import { ApiaryList } from './components/apiary/apiary-list/apiary-list';
import { ApiaryForm } from './components/apiary/apiary-form/apiary-form';
import { ApiaryDetails } from './components/apiary/apiary-details/apiary-details';
import { HiveList } from './components/hive/hive-list/hive-list';
import { HiveForm } from './components/hive/hive-form/hive-form';
import { HiveDetails } from './components/hive/hive-details/hive-details';
import { InspectionList } from './components/inspection/inspection-list/inspection-list';
import { InspectionForm } from './components/inspection/inspection-form/inspection-form';
import { InspectionDetails } from './components/inspection/inspection-details/inspection-details';
import { HarvestList } from './components/harvest/harvest-list/harvest-list';
import { HarvestForm } from './components/harvest/harvest-form/harvest-form';
import { HarvestDetails } from './components/harvest/harvest-details/harvest-details';

/**
 * Each entity has 4 views: list, add (new), details (:id) and edit (:id/edit).
 * 'new' is declared before ':id' so it is not interpreted as an id.
 */
export const routes: Routes = [
  { path: '', component: Home, title: 'Dashboard – Apiary Manager' },

  // Beekeepers
  { path: 'beekeepers', component: BeekeeperList, title: 'Beekeepers' },
  { path: 'beekeepers/new', component: BeekeeperForm, title: 'New beekeeper' },
  { path: 'beekeepers/:id', component: BeekeeperDetails, title: 'Beekeeper details' },
  { path: 'beekeepers/:id/edit', component: BeekeeperForm, title: 'Edit beekeeper' },

  // Flora
  { path: 'flora', component: FloraList, title: 'Flora' },
  { path: 'flora/new', component: FloraForm, title: 'New flora' },
  { path: 'flora/:id', component: FloraDetails, title: 'Flora details' },
  { path: 'flora/:id/edit', component: FloraForm, title: 'Edit flora' },

  // Apiaries
  { path: 'apiaries', component: ApiaryList, title: 'Apiaries' },
  { path: 'apiaries/new', component: ApiaryForm, title: 'New apiary' },
  { path: 'apiaries/:id', component: ApiaryDetails, title: 'Apiary details' },
  { path: 'apiaries/:id/edit', component: ApiaryForm, title: 'Edit apiary' },

  // Hives
  { path: 'hives', component: HiveList, title: 'Hives' },
  { path: 'hives/new', component: HiveForm, title: 'New hive' },
  { path: 'hives/:id', component: HiveDetails, title: 'Hive details' },
  { path: 'hives/:id/edit', component: HiveForm, title: 'Edit hive' },

  // Inspections
  { path: 'inspections', component: InspectionList, title: 'Inspections' },
  { path: 'inspections/new', component: InspectionForm, title: 'New inspection' },
  { path: 'inspections/:id', component: InspectionDetails, title: 'Inspection details' },
  { path: 'inspections/:id/edit', component: InspectionForm, title: 'Edit inspection' },

  // Harvests
  { path: 'harvests', component: HarvestList, title: 'Harvests' },
  { path: 'harvests/new', component: HarvestForm, title: 'New harvest' },
  { path: 'harvests/:id', component: HarvestDetails, title: 'Harvest details' },
  { path: 'harvests/:id/edit', component: HarvestForm, title: 'Edit harvest' },

  // Wildcard: any unknown URL
  { path: '**', component: NotFound, title: 'Page not found' },
];
