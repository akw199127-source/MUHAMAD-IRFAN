
export enum AppView {
  HOME = 'home',
  CMD_CONFIG = 'cmd-config',
  REKAP_DATA = 'rekap-data',
  ALTER_FALLOUT = 'alter-fallout',
  DATA_GPON = 'data-gpon',
  FALLOUT = 'fallout'
}

export interface FalloutRecord {
  id: string;
  orderId: string;
  customerName: string;
  type: 'Provisioning' | 'Validation' | 'Hardware';
  status: 'Pending' | 'In-Progress' | 'Resolved';
  errorMsg: string;
  timestamp: string;
}

export interface GponDevice {
  id: string;
  rumus: string;
  region: string;
  witel: string;
  sto: string;
  gpon: string;
  slot: string;
  port: string;
  odpLocation: string;
  status: 'Online' | 'Offline' | 'Alarm';
}

export interface RekapRecord {
  dateCrea: string;
  dateMod: string;
  workOrder: string;
  scOrderId: string;
  ossOrderId: string;
  serviceName: string;
  description: string;
  crmOrder: string;
  ownerGroup: string;
  status: string;
  productName: string;
  address: string;
  witel: string;
  customer: string;
  workzone: string;
  region: string;
  statusDate: string;
  schedStart: string;
  contactNo: string;
  woClass: string;
  noKontrak: string;
  productType: string;
  bookingDate: string;
}
