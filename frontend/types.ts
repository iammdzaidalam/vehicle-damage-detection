export interface CarDetails {
  make: string;
  model: string;
  year: number;
  trim: string;
  vin: string;
  waybill: string;
  serviceId: string;
  mileage: string;
  users: number;
  location: string;
  owners: number;
}

export interface ExpenseItem {
  name: string;
  value: number;
  percentage: number;
  status: 'Added' | 'Impairment';
}

export interface ChartData {
  name: string;
  value: number;
  color: string;
}
