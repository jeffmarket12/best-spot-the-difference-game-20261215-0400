/**
 * Twin Lantern Cove - Screenshot Staging Logic
 */
window.__shotReady = false;

export function initShotStaging(stateManager) {
  const urlParams = new URLSearchParams(window.location.search);
  const shot = urlParams.get('shot');

  if (shot) {
    setTimeout(() => {
      if (shot === 'cover') {
        stateManager.setScreen('cover');
      } else if (shot === 'play') {
        stateManager.loadLevel(1); // Level 2
        stateManager.setFoundCount(3);
        stateManager.state.score = 450;
        stateManager.state.time = 45;
        stateManager.setScreen('play');
      } else if (shot === 'hint') {
        stateManager.loadLevel(2); // Level 3
        stateManager.setFoundCount(2);
        stateManager.state.score = 300;
        stateManager.triggerHint();
        stateManager.setScreen('play');
      } else if (shot === 'win') {
        stateManager.loadLevel(0); // Level 1
        stateManager.setAllFound();
        stateManager.state.score = 1250;
        stateManager.setScreen('win');
      }
      window.__shotReady = true;
    }, 400);
  }
}
