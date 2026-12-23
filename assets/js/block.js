/**
 * Native Gutenberg Block for GR Review – Google Reviews Widget
 * Zero build step required (uses core wp.* globals).
 */
( function ( blocks, element, components, blockEditor, i18n, serverSideRender ) {
	'use strict';

	var el = element.createElement;
	var Fragment = element.Fragment;
	var __ = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var useBlockProps = blockEditor.useBlockProps;
	var PanelBody = components.PanelBody;
	var SelectControl = components.SelectControl;
	var TextControl = components.TextControl;
	var RangeControl = components.RangeControl;
	var ToggleControl = components.ToggleControl;
	var Placeholder = components.Placeholder;
	var Button = components.Button;
	var SSR = serverSideRender || ( wp && wp.serverSideRender );

	var data = window.grreviewBlockData || {};

	var layoutOptions = data.layouts || [
		{ label: 'Carousel Slider', value: 'carousel' },
		{ label: 'Spotlight Slider', value: 'slider' },
		{ label: 'Masonry Grid', value: 'grid' },
		{ label: 'Vertical Feed', value: 'list' },
		{ label: 'Rating Badge Pill', value: 'badge' },
		{ label: 'Stacked Rating Card', value: 'badge_card' },
		{ label: 'Mini Rating Strip', value: 'mini_badge' },
		{ label: 'Floating Corner Badge', value: 'floating' },
		{ label: 'Summary Ribbon', value: 'ribbon' },
		{ label: 'Excellent Sticker', value: 'sticker' },
		{ label: 'Quote Wall', value: 'quote' },
		{ label: 'Review Collector Card', value: 'cta' }
	];

	var langOptions = data.languages || [
		{ label: 'Auto (Match Page)', value: 'auto' },
		{ label: 'English', value: 'en' },
		{ label: 'Español', value: 'es' },
		{ label: 'Français', value: 'fr' },
		{ label: 'Deutsch', value: 'de' },
		{ label: 'Italiano', value: 'it' },
		{ label: 'Português', value: 'pt' },
		{ label: 'Nederlands', value: 'nl' },
		{ label: 'Polski', value: 'pl' },
		{ label: 'Українська', value: 'uk' },
		{ label: 'العربية (RTL)', value: 'ar' },
		{ label: 'Türkçe', value: 'tr' },
		{ label: 'हिन्दी', value: 'hi' },
		{ label: '日本語', value: 'ja' },
		{ label: '中文', value: 'zh' },
		{ label: '한국어', value: 'ko' },
		{ label: 'Svenska', value: 'sv' },
		{ label: 'Dansk', value: 'da' },
		{ label: 'Română', value: 'ro' }
	];

	blocks.registerBlockType( 'grreview/google-reviews', {
		apiVersion: 2,
		title: __( 'Google Reviews (GR Review)', 'gr-review-reviews-widget-for-google' ),
		description: __( 'Embed responsive Google reviews, ratings, and testimonials with 12 layouts and 18 languages.', 'gr-review-reviews-widget-for-google' ),
		icon: 'star-filled',
		category: 'widgets',
		keywords: [
			__( 'google reviews', 'gr-review-reviews-widget-for-google' ),
			__( 'reviews widget', 'gr-review-reviews-widget-for-google' ),
			__( 'testimonials', 'gr-review-reviews-widget-for-google' ),
			__( 'rating badge', 'gr-review-reviews-widget-for-google' ),
			__( 'slider', 'gr-review-reviews-widget-for-google' )
		],
		supports: {
			html: false,
			align: [ 'wide', 'full' ]
		},
		attributes: {
			id: { type: 'string', default: data.defaultId || '' },
			layout: { type: 'string', default: data.defaultLayout || 'carousel' },
			theme: { type: 'string', default: data.defaultTheme || 'light' },
			min_rating: { type: 'string', default: String( data.defaultMinRating || '4' ) },
			limit: { type: 'number', default: Number( data.defaultLimit || 6 ) },
			sort: { type: 'string', default: data.defaultSort || 'default' },
			lang: { type: 'string', default: data.defaultLang || 'auto' },
			position: { type: 'string', default: 'right' },
			autoplay: { type: 'boolean', default: false },
			hide_empty: { type: 'boolean', default: false }
		},

		edit: function ( props ) {
			var attrs = props.attributes;
			var blockProps = useBlockProps( { className: 'grreview-block-editor-wrap' } );

			var sourceOptions = [
				{ label: __( 'Default Connected / Saved Source', 'gr-review-reviews-widget-for-google' ), value: '' }
			];
			if ( data.connectedName ) {
				sourceOptions.push( {
					label: __( 'Connected: ', 'gr-review-reviews-widget-for-google' ) + data.connectedName,
					value: data.connectedId || ''
				} );
			}
			sourceOptions.push(
				{ label: __( 'Manual Customer Testimonials', 'gr-review-reviews-widget-for-google' ), value: 'manual' },
				{ label: __( 'Demo: BrightSmile Dental Studio', 'gr-review-reviews-widget-for-google' ), value: 'preset_dental' },
				{ label: __( 'Demo: Artisan Bakery & Cafe', 'gr-review-reviews-widget-for-google' ), value: 'preset_bakery' },
				{ label: __( 'Demo: Summit Legal Partners', 'gr-review-reviews-widget-for-google' ), value: 'preset_law' }
			);

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __( 'Review Source & Layout', 'gr-review-reviews-widget-for-google' ), initialOpen: true },
						el( SelectControl, {
							label: __( 'Source / Preset', 'gr-review-reviews-widget-for-google' ),
							value: attrs.id,
							options: sourceOptions,
							onChange: function ( v ) { props.setAttributes( { id: v } ); }
						} ),
						el( TextControl, {
							label: __( 'Custom Place ID / Widget ID (optional)', 'gr-review-reviews-widget-for-google' ),
							value: attrs.id,
							help: __( 'Leave blank to use your connected business from GR Review settings.', 'gr-review-reviews-widget-for-google' ),
							onChange: function ( v ) { props.setAttributes( { id: v } ); }
						} ),
						el( SelectControl, {
							label: __( 'Layout', 'gr-review-reviews-widget-for-google' ),
							value: attrs.layout,
							options: layoutOptions,
							onChange: function ( v ) { props.setAttributes( { layout: v } ); }
						} ),
						el( SelectControl, {
							label: __( 'Theme', 'gr-review-reviews-widget-for-google' ),
							value: attrs.theme,
							options: [
								{ label: __( 'Light', 'gr-review-reviews-widget-for-google' ), value: 'light' },
								{ label: __( 'Dark', 'gr-review-reviews-widget-for-google' ), value: 'dark' },
								{ label: __( 'Transparent', 'gr-review-reviews-widget-for-google' ), value: 'transparent' },
								{ label: __( 'Auto (System)', 'gr-review-reviews-widget-for-google' ), value: 'auto' }
							],
							onChange: function ( v ) { props.setAttributes( { theme: v } ); }
						} )
					),
					el(
						PanelBody,
						{ title: __( 'Filtering, Language & Behavior', 'gr-review-reviews-widget-for-google' ), initialOpen: false },
						el( SelectControl, {
							label: __( 'Minimum Star Rating', 'gr-review-reviews-widget-for-google' ),
							value: attrs.min_rating,
							options: [
								{ label: __( 'Show all reviews (1–5★)', 'gr-review-reviews-widget-for-google' ), value: '1' },
								{ label: __( '4★ and 5★ reviews', 'gr-review-reviews-widget-for-google' ), value: '4' },
								{ label: __( '5★ reviews only', 'gr-review-reviews-widget-for-google' ), value: '5' }
							],
							onChange: function ( v ) { props.setAttributes( { min_rating: v } ); }
						} ),
						el( RangeControl, {
							label: __( 'Max Reviews Shown', 'gr-review-reviews-widget-for-google' ),
							value: attrs.limit,
							min: 1,
							max: 30,
							onChange: function ( v ) { props.setAttributes( { limit: v } ); }
						} ),
						el( SelectControl, {
							label: __( 'Sort Order', 'gr-review-reviews-widget-for-google' ),
							value: attrs.sort,
							options: [
								{ label: __( 'Default Order', 'gr-review-reviews-widget-for-google' ), value: 'default' },
								{ label: __( 'Highest Rated First', 'gr-review-reviews-widget-for-google' ), value: 'highest' },
								{ label: __( 'Lowest Rated First', 'gr-review-reviews-widget-for-google' ), value: 'lowest' }
							],
							onChange: function ( v ) { props.setAttributes( { sort: v } ); }
						} ),
						el( SelectControl, {
							label: __( 'Interface Language', 'gr-review-reviews-widget-for-google' ),
							value: attrs.lang,
							options: langOptions,
							onChange: function ( v ) { props.setAttributes( { lang: v } ); }
						} ),
						attrs.layout === 'floating' && el( SelectControl, {
							label: __( 'Floating Corner Position', 'gr-review-reviews-widget-for-google' ),
							value: attrs.position,
							options: [
								{ label: __( 'Bottom Right', 'gr-review-reviews-widget-for-google' ), value: 'right' },
								{ label: __( 'Bottom Left', 'gr-review-reviews-widget-for-google' ), value: 'left' }
							],
							onChange: function ( v ) { props.setAttributes( { position: v } ); }
						} ),
						( attrs.layout === 'carousel' || attrs.layout === 'slider' ) && el( ToggleControl, {
							label: __( 'Auto-advance slides', 'gr-review-reviews-widget-for-google' ),
							checked: !! attrs.autoplay,
							onChange: function ( v ) { props.setAttributes( { autoplay: v } ); }
						} ),
						el( ToggleControl, {
							label: __( 'Hide reviews without text', 'gr-review-reviews-widget-for-google' ),
							checked: !! attrs.hide_empty,
							onChange: function ( v ) { props.setAttributes( { hide_empty: v } ); }
						} )
					)
				),
				el(
					'div',
					blockProps,
					el(
						Placeholder,
						{
							icon: 'star-filled',
							label: __( 'GR Review – Google Reviews Widget', 'gr-review-reviews-widget-for-google' ),
							instructions: __( 'Layout: ', 'gr-review-reviews-widget-for-google' ) + attrs.layout +
								' · ' + __( 'Theme: ', 'gr-review-reviews-widget-for-google' ) + attrs.theme +
								' · ' + __( 'Min rating: ', 'gr-review-reviews-widget-for-google' ) + attrs.min_rating + '★' +
								' · ' + __( 'Language: ', 'gr-review-reviews-widget-for-google' ) + attrs.lang
						},
						el(
							'div',
							{ style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
							el(
								Button,
								{
									variant: 'secondary',
									href: data.settingsUrl || 'admin.php?page=grreview-google-reviews'
								},
								__( 'Open GR Review Studio', 'gr-review-reviews-widget-for-google' )
							),
							el(
								'span',
								{ style: { fontSize: '12px', color: '#64748b' } },
								__( 'Live reviews render cleanly on the frontend with zero jQuery.', 'gr-review-reviews-widget-for-google' )
							)
						)
					),
					SSR ? el( SSR, {
						block: 'grreview/google-reviews',
						attributes: attrs,
						className: 'grreview-ssr-hidden'
					} ) : null
				)
			);
		},

		save: function () {
			return null;
		}
	} );
}(
	window.wp.blocks,
	window.wp.element,
	window.wp.components,
	window.wp.blockEditor || window.wp.editor,
	window.wp.i18n,
	window.wp.serverSideRender
) );
