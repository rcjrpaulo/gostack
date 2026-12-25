declare global {
  namespace ReactNavigation {
    interface RootParamList {
      SignIn: undefined;
      SignUp: undefined;
      Dashboard: undefined;
      Profile: undefined;
      CreateAppointment: { providerId: string };
      AppointmentCreated: { date: number };
    }
  }
}

export {};
