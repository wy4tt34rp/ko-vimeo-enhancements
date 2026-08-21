( function () {
	'use strict';

	const selectors = {
		trigger: '.ko-vimeo-trigger',
		overlay: '.ko-vimeo-overlay',
		close: '.ko-vimeo-close',
		iframe: 'iframe[src*="vimeo.com"], iframe[data-src*="vimeo.com"]'
	};

	function buildPlayerUrl( iframe, autoplay ) {
		const source = iframe.getAttribute( 'src' ) || iframe.getAttribute( 'data-src' );

		if ( ! source ) {
			return '';
		}

		const url = new URL( source, window.location.href );

		url.searchParams.set( 'autoplay', autoplay ? '1' : '0' );
		url.searchParams.set( 'controls', '0' );
		url.searchParams.set( 'title', '0' );
		url.searchParams.set( 'byline', '0' );
		url.searchParams.set( 'portrait', '0' );
		url.searchParams.set( 'playsinline', '1' );
		url.searchParams.set( 'api', '1' );

		return url.toString();
	}

	function updatePlayerUrl( iframe, autoplay ) {
		const url = buildPlayerUrl( iframe, autoplay );

		if ( ! url ) {
			return;
		}

		if ( iframe.hasAttribute( 'data-src' ) ) {
			iframe.setAttribute( 'data-src', url );
		}

		if ( autoplay || iframe.getAttribute( 'src' ) ) {
			iframe.src = url;
		}
	}

	function raiseOverlayLayer( overlay ) {
		const canvas = overlay.closest( '[data-canvas]' );

		if ( canvas ) {
			canvas.style.setProperty( 'position', 'relative', 'important' );
			canvas.style.setProperty( 'z-index', '2147483646', 'important' );
		}

		overlay.style.setProperty( 'z-index', '2147483647', 'important' );
	}

	function moveTitleToAriaLabel( iframe ) {
		const title = iframe.getAttribute( 'title' );

		if ( ! title ) {
			return;
		}

		if ( ! iframe.getAttribute( 'aria-label' ) ) {
			iframe.setAttribute( 'aria-label', title );
		}

		iframe.removeAttribute( 'title' );
	}

	function hideVideoTitles() {
		document.querySelectorAll( '.ko-vimeo-hero iframe, .ko-vimeo-overlay iframe' ).forEach( moveTitleToAriaLabel );
	}

	function getIframe( overlay ) {
		const iframe = overlay.querySelector( selectors.iframe );

		if ( ! iframe ) {
			return null;
		}

		moveTitleToAriaLabel( iframe );
		iframe.setAttribute( 'allow', 'autoplay; fullscreen; picture-in-picture' );

		return iframe;
	}

	function findOverlay( trigger ) {
		const target = trigger.getAttribute( 'data-ko-vimeo-target' );

		if ( target ) {
			try {
				return document.querySelector( target );
			} catch ( error ) {
				return null;
			}
		}

		return document.querySelector( selectors.overlay );
	}

	function playOverlay( overlay ) {
		raiseOverlayLayer( overlay );

		const iframe = getIframe( overlay );

		if ( iframe ) {
			iframe.addEventListener( 'load', function () {
				iframe.contentWindow.postMessage(
					JSON.stringify( { method: 'ping' } ),
					'https://player.vimeo.com'
				);
			}, { once: true } );

			updatePlayerUrl( iframe, true );
		}
	}

	function resetOverlay( overlay ) {
		const iframe = getIframe( overlay );

		if ( ! iframe ) {
			return;
		}

		iframe.contentWindow.postMessage(
			JSON.stringify( { method: 'pause' } ),
			'https://player.vimeo.com'
		);

		updatePlayerUrl( iframe, false );
	}

	window.addEventListener( 'message', function ( event ) {
		let data = event.data;
		let activeOverlay = null;

		if ( event.origin !== 'https://player.vimeo.com' ) {
			return;
		}

		if ( typeof data === 'string' ) {
			try {
				data = JSON.parse( data );
			} catch ( error ) {
				return;
			}
		}

		if ( ! data ) {
			return;
		}

		document.querySelectorAll( selectors.overlay ).forEach( function ( overlay ) {
			const iframe = overlay.querySelector( selectors.iframe );

			if ( iframe && iframe.contentWindow === event.source ) {
				activeOverlay = overlay;
			}
		} );

		if ( ! activeOverlay ) {
			return;
		}

		if ( data.event === 'ready' || data.method === 'ping' ) {
			const iframe = activeOverlay.querySelector( selectors.iframe );

			iframe.contentWindow.postMessage(
				JSON.stringify( {
					method: 'addEventListener',
					value: 'ended'
				} ),
				'https://player.vimeo.com'
			);
			return;
		}

		if ( data.event !== 'ended' && data.event !== 'finish' ) {
			return;
		}

		const closeButton = activeOverlay.querySelector( selectors.close );

		if ( closeButton ) {
			closeButton.click();
		} else {
			resetOverlay( activeOverlay );
		}
	} );

	hideVideoTitles();

	document.addEventListener( 'click', function ( event ) {
		const trigger = event.target.closest( selectors.trigger );

		if ( trigger ) {
			const overlay = findOverlay( trigger );

			if ( overlay ) {
				playOverlay( overlay );
			}
			return;
		}

		const closeButton = event.target.closest( selectors.close );

		if ( closeButton ) {
			const overlay = closeButton.closest( selectors.overlay );

			if ( overlay ) {
				resetOverlay( overlay );
			}
		}
	}, true );
}() );
