const isVisible = (rect: DOMRect) =>
  rect.bottom > 0 && rect.right > 0 &&
  rect.top < window.innerHeight && rect.left < window.innerWidth;

export function animateCartAddition(
  cart: HTMLAnchorElement,
  image: HTMLImageElement | null,
  button: HTMLElement | null,
  fallbackImage: string,
) {
  const destination = cart.getBoundingClientRect();
  const showFloatingCart = !isVisible(destination);
  let pulse: Animation | undefined;

  if (typeof cart.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { showFloatingCart, cleanUp: () => {} };
  }

  function bounce() {
    if (cart.isConnected && !showFloatingCart) {
      pulse = cart.animate(
        [{ scale: "1" }, { scale: "1.12" }, { scale: "1" }],
        { duration: 320, easing: "ease-out" },
      );
    }
  }

  const imageRect = image?.getBoundingClientRect();
  const source = imageRect && isVisible(imageRect) ? imageRect : button?.getBoundingClientRect();
  if (!source || !isVisible(source)) {
    bounce();
    return { showFloatingCart, cleanUp: () => pulse?.cancel() };
  }

  const size = 58;
  const startX = Math.min(window.innerWidth - size, Math.max(0, source.x + (source.width - size) / 2));
  const startY = Math.min(window.innerHeight - size, Math.max(0, source.y + (source.height - size) / 2));
  const targetX = showFloatingCart ? window.innerWidth - 90 : destination.x + destination.width / 2;
  const targetY = showFloatingCart ? window.innerHeight - 38 : destination.y + destination.height / 2;
  const dx = targetX - startX - size / 2;
  const dy = targetY - startY - size / 2;

  const tile = document.createElement("img");
  tile.alt = "";
  tile.setAttribute("aria-hidden", "true");
  tile.src = image?.currentSrc || fallbackImage;
  tile.className = "pointer-events-none fixed z-60 rounded-xl border-2 border-teal-400 bg-white object-cover shadow-lg";
  Object.assign(tile.style, {
    left: `${startX}px`, top: `${startY}px`, width: `${size}px`, height: `${size}px`,
  });
  document.body.append(tile);
  const flight = tile.animate([
    { transform: "translate(0, 0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 40}px) scale(.85)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.25 },
  ], { duration: 580, easing: "ease-in-out" });
  flight.onfinish = () => {
    tile.remove();
    bounce();
  };

  return {
    showFloatingCart,
    cleanUp: () => {
      flight.cancel();
      pulse?.cancel();
      tile.remove();
    },
  };
}
