declare module "react-big-calendar" {
  import { ComponentType } from "react";

  export interface Event {
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    [key: string]: any;
  }

  export interface CalendarProps {
    events: Event[];
    startAccessor?: string | ((event: Event) => Date);
    endAccessor?: string | ((event: Event) => Date);
    titleAccessor?: string | ((event: Event) => string);
    defaultView?: string;
    views?: string[];
    localizer: any;
    [key: string]: any;
  }

  const Calendar: ComponentType<CalendarProps>;

  export function momentLocalizer(moment: any): any;
  export function dateFnsLocalizer(options: any): any;

  export default Calendar;
}
