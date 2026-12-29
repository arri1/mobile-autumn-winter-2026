export type RootTabParamList = {
  Home: undefined;
  Labs: undefined;
  Chat: undefined;
  About: undefined;
};

export type LabsStackParamList = {
  LabsHome: undefined;
  Counter: undefined;
  Timer: undefined;
  Posts: undefined;
  PostView: { id: number };
  PostEditor: { id?: number };
};