import { describe, expect, it } from 'vitest';
import { createCard, createEntity, mount } from './fixtures';

describe('rendering and visual options', () => {
  it('renders content and every styling/boolean option', async () => {
    const entity = createEntity('light.test', 'on', {
      friendly_name: 'Kitchen', brightness: 128, rgb_color: [255, 0, 0],
    });
    const { card } = createCard(entity, {
      name: 'Custom name', icon: 'mdi:lamp', show_percentage: true,
      colorize: true, bold_text: true, vertical: true,
      show_icon_halo: true, constant_icon_color: true,
      use_alternative_slider_color: true, no_scale: true,
      no_transition_animation: true, height: 180, width: '90px',
      icon_size: 30, icon_box_size: 44, slider_opacity: 0.4,
      text_size: 16, color: '#123456', background_color: '#ffffff',
      text_color: '#111111', icon_color: '#222222', icon_off_color: '#333333',
      border_color: '#444444', border_radius: 8, border_style: 'dashed',
      border_width: 2,
    });
    await mount(card);

    const root = card.shadowRoot!;
    expect(root.querySelector('#name')?.textContent).toBe('Custom name');
    expect((root.querySelector('#percentage') as HTMLElement).innerText).toBe('50%');
    expect(root.querySelector('#percentage')?.classList.contains('hide')).toBe(false);
    expect(root.querySelector('#slider')?.classList.contains('colorize')).toBe(true);
    expect(root.querySelector('#label')?.classList.contains('bold')).toBe(true);
    expect(root.querySelector('#container')?.classList.contains('vertical')).toBe(true);
    expect(card.style.getPropertyValue('--bsc-height')).toBe('180px');
    expect(card.style.getPropertyValue('--bsc-width')).toBe('90px');
    expect(card.style.getPropertyValue('--bsc-icon-size')).toBe('30px');
    expect(card.style.getPropertyValue('--bsc-icon-box-size')).toBe('44px');
    expect(card.style.getPropertyValue('--bsc-slider-opacity')).toBe('0.4');
    expect(card.style.getPropertyValue('--bsc-text-size')).toBe('16px');
    expect(card.style.getPropertyValue('--bsc-slider-color')).toBe('#123456');
    expect(card.style.getPropertyValue('--bsc-background')).toBe('#ffffff');
    expect(card.style.getPropertyValue('--bsc-primary-text-color')).toBe('#111111');
    expect(card.style.getPropertyValue('--bsc-border-color')).toBe('#444444');
    expect(card.style.getPropertyValue('--bsc-border-radius')).toBe('8px');
    expect(card.style.getPropertyValue('--bsc-border-style')).toBe('dashed');
    expect(card.style.getPropertyValue('--bsc-border-width')).toBe('2px');
    expect(card.style.getPropertyValue('--bsc-default-slider-color')).toContain('paper-slider');
    expect(card.style.getPropertyValue('--bsc-icon-brightness')).toBe('100%');
    expect(card.style.getPropertyValue('--bsc-icon-background')).toContain('color-mix');
    expect(card.style.getPropertyValue('--bsc-icon-color')).toBe('#222222');
    expect(card.style.getPropertyValue('--bsc-pressed-transform')).toBe('none');
    expect(card.style.getPropertyValue('--bsc-slider-transition')).toBe('none');
  });

  it('uses defaults, entity name, hidden percentage and removable styles', async () => {
    const entity = createEntity('fan.office', 'on', { friendly_name: 'Office fan', percentage: 35 });
    const { card } = createCard(entity);
    await mount(card);
    expect(card.shadowRoot?.querySelector('#name')?.textContent).toBe('Office fan');
    expect(card.shadowRoot?.querySelector('#percentage')?.classList.contains('hide')).toBe(true);
    expect(card.shadowRoot?.querySelector('#container')?.classList.contains('vertical')).toBe(false);
    expect(card.dataset.domain).toBe('fan');
    expect(card.dataset.state).toBe('on');
  });

  it.each(['off', 'unavailable', 'unknown'])('renders the %s state', async state => {
    const entity = createEntity('light.test', state, { brightness: 128 });
    const { card } = createCard(entity, {
      show_percentage: true, show_icon_halo: true, icon_off_color: '#999999',
    });
    await mount(card);
    expect(card.shadowRoot?.querySelector('#icon')?.getAttribute('data-state')).toBe(state);
    expect(card.style.getPropertyValue('--bsc-icon-color')).toBe('#999999');
    if (state === 'unavailable' || state === 'unknown') {
      expect(card.style.getPropertyValue('--bsc-opacity')).toBe('0.5');
      expect(card._getRange()).toEqual({ min: 0, max: 0 });
    } else {
      expect((card.shadowRoot?.querySelector('#percentage') as HTMLElement).innerText).toBe('off');
    }
  });

  it('renders climate temperatures with one decimal and their unit', async () => {
    const entity = createEntity('climate.test', 'heat', {
      friendly_name: 'Heating', temperature: 21.6, min_temp: 7, max_temp: 35,
      unit_of_measurement: '°C',
    });
    const { card } = createCard(entity, { show_percentage: true });
    await mount(card);
    expect((card.shadowRoot?.querySelector('#percentage') as HTMLElement).innerText).toBe('21.6°C');

    const wholeDegreeEntity = createEntity('climate.whole_degree', 'heat', {
      temperature: 21, min_temp: 7, max_temp: 35, unit_of_measurement: '°C',
    });
    const { card: wholeDegreeCard } = createCard(wholeDegreeEntity, { show_percentage: true });
    await mount(wholeDegreeCard);
    expect((wholeDegreeCard.shadowRoot?.querySelector('#percentage') as HTMLElement).innerText).toBe('21.0°C');

    const { card: percentageRangeCard } = createCard(entity, {
      show_percentage: true, min: 0, max: 100,
    });
    await mount(percentageRangeCard);
    expect((percentageRangeCard.shadowRoot?.querySelector('#percentage') as HTMLElement).innerText).toBe('21.6°C');
  });

  it('renders an error card for a missing configured entity', async () => {
    const entity = createEntity('light.existing');
    const { card, hass } = createCard(entity);
    card.setConfig({ entity: 'light.missing' });
    card.hass = hass;
    await mount(card);
    expect(card.shadowRoot?.querySelector('hui-error-card')).not.toBeNull();
  });

  it('renders inactive states for cover, valve, and media_player', async () => {
    const cover = createEntity('cover.garage', 'closed', { current_position: 0 });
    const { card: coverCard } = createCard(cover, { icon_off_color: '#888888' });
    await mount(coverCard);
    expect(coverCard.style.getPropertyValue('--bsc-entity-color')).toBe('var(--bsc-off-color)');
    expect(coverCard.style.getPropertyValue('--bsc-icon-color')).toBe('#888888');

    const valve = createEntity('valve.main', 'closed', { current_position: 0 });
    const { card: valveCard } = createCard(valve, { icon_off_color: '#888888' });
    await mount(valveCard);
    expect(valveCard.style.getPropertyValue('--bsc-entity-color')).toBe('var(--bsc-off-color)');
    expect(valveCard.style.getPropertyValue('--bsc-icon-color')).toBe('#888888');

    const player = createEntity('media_player.tv', 'idle', { volume_level: 0.2 });
    const { card: playerCard } = createCard(player, { icon_off_color: '#888888' });
    await mount(playerCard);
    expect(playerCard.style.getPropertyValue('--bsc-entity-color')).toBe('var(--bsc-off-color)');
    expect(playerCard.style.getPropertyValue('--bsc-icon-color')).toBe('#888888');
  });

  it('renders ARIA slider attributes on #container', async () => {
    const entity = createEntity('light.bedroom', 'on', {
      friendly_name: 'Bedroom Light',
      brightness: 204, // 80%
    });
    const { card } = createCard(entity, { show_percentage: true });
    await mount(card);
    const container = card.shadowRoot?.querySelector('#container');
    expect(container?.getAttribute('role')).toBe('slider');
    expect(container?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(container?.getAttribute('aria-label')).toBe('Bedroom Light');
    expect(container?.getAttribute('aria-valuenow')).toBe('80');
    expect(container?.getAttribute('aria-valuemin')).toBe('0');
    expect(container?.getAttribute('aria-valuemax')).toBe('100');
    expect(container?.getAttribute('aria-valuetext')).toBe('80%');

    // Vertical orientation
    const { card: verticalCard } = createCard(entity, { vertical: true });
    await mount(verticalCard);
    expect(verticalCard.shadowRoot?.querySelector('#container')?.getAttribute('aria-orientation')).toBe('vertical');

    // Unrounded brightness value formatted cleanly without floating noise
    const unroundedEntity = createEntity('light.unrounded', 'on', {
      brightness: 128, // 50.196...%
    });
    const { card: unroundedCard } = createCard(unroundedEntity);
    await mount(unroundedCard);
    const unroundedContainer = unroundedCard.shadowRoot?.querySelector('#container');
    expect(unroundedContainer?.getAttribute('aria-valuenow')).toBe('50');
    expect(unroundedContainer?.getAttribute('aria-valuetext')).toBe('50%');

    // Entity-derived range bounds are reflected in ARIA attributes on first render
    const climate = createEntity('climate.living', 'heat', {
      friendly_name: 'Living Room',
      temperature: 21.5,
      min_temp: 7,
      max_temp: 35,
      unit_of_measurement: '°C',
    });
    const { card: climateCard } = createCard(climate);
    await mount(climateCard);
    const climateContainer = climateCard.shadowRoot?.querySelector('#container');
    expect(climateContainer?.getAttribute('aria-valuemin')).toBe('7');
    expect(climateContainer?.getAttribute('aria-valuemax')).toBe('35');
    expect(climateContainer?.getAttribute('aria-valuenow')).toBe('21.5');
    expect(climateContainer?.getAttribute('aria-valuetext')).toBe('21.5°C');

    // Unavailable entity sets ARIA bounds to 0 on first render
    const unavailable = createEntity('light.offline', 'unavailable', {});
    const { card: unavailableCard } = createCard(unavailable);
    await mount(unavailableCard);
    const unavailableContainer = unavailableCard.shadowRoot?.querySelector('#container');
    expect(unavailableContainer?.getAttribute('aria-valuemin')).toBe('0');
    expect(unavailableContainer?.getAttribute('aria-valuemax')).toBe('0');

    // Keyboard focus-visible style is preserved
    expect((climateCard.constructor as typeof import('../src/big-slider-card').BigSliderCard).styles.cssText)
      .toContain('#container:focus-visible');
  });

  it('updates or clears entity state when setConfig changes or removes entity', async () => {
    const first = createEntity('light.first', 'on', { friendly_name: 'First Light', brightness: 128 });
    const second = createEntity('light.second', 'on', { friendly_name: 'Second Light', brightness: 204 });
    const { card, hass } = createCard(first);
    hass.states[second.entity_id] = second;
    await mount(card);
    expect(card.shadowRoot?.querySelector('#name')?.textContent).toBe('First Light');

    card.setConfig({ entity: 'light.second' });
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector('#name')?.textContent).toBe('Second Light');

    card.setConfig({});
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector('#name')?.textContent).toBe('Example Light');
  });

  it('preserves dragged percentage text on an off light while updates are paused', async () => {
    const entity = createEntity('light.off_drag', 'off', { brightness: 0 });
    const { card } = createCard(entity, { show_percentage: true });
    await mount(card);
    const percentage = card.shadowRoot?.querySelector('#percentage') as HTMLElement;
    expect(percentage.textContent).toBe('off');

    card._stopUpdates();
    Reflect.set(card, 'currentValue', 65);
    card._updateSlider();
    expect(percentage.textContent).toBe('65%');

    card._updateColors();
    expect(percentage.textContent).toBe('65%');
  });
});
