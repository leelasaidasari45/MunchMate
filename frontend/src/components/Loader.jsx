import '../styles/Loader.css';

// Simple centered loading spinner
// Used during API calls and auth checks
const Loader = ({ fullPage = true, size = 'medium' }) => {
  return (
    <div className={`loader-wrapper ${fullPage ? 'loader-fullpage' : ''}`}>
      <div className={`spinner spinner-${size}`}></div>
    </div>
  );
};

export default Loader;

