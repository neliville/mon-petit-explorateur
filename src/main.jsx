import { render } from 'preact';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './styles/global.css';
import { App } from './app/App.jsx';
import { setupPwa } from './app/UpdateBanner.jsx';

render(<App />, document.getElementById('app'));
setupPwa();
