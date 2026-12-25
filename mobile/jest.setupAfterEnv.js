import { configure } from '@testing-library/react-native';

// A busy machine can take more than the default second to answer or change screens.
configure({ asyncUtilTimeout: 10000 });
