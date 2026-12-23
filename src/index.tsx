import { render } from '@solidjs/web';
import 'katex/dist/katex.min.css';
import './styles/index.css';
import App from './App.tsx';

render(() => <App />, document.getElementById('root')!);
