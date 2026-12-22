---
title: 'FlyByWire A320neo: Cold and Dark to Engine Start'
description: 'Power up the FlyByWire A32NX in MSFS from cold and dark, align the IRS, set up the FCU and start both engines. Short steps with a checklist after each one.'
slug: 'a320-cold-and-dark-to-engine-start'
date: '2026-09-28T10:00:00.000Z'
category: 'Tutorial'
status: 'published'
timage: '/images/news/a320-cold-and-dark-to-engine-start/a320-flight-deck.webp'
bannerImage: '/images/news/a320-cold-and-dark-to-engine-start/a320-flight-deck.webp'
imageAltText: 'A dark A320 flight deck from behind the pilots, with the displays and overhead panel lit'
imageCredit: 'Photo: Pattharapong Sittirach, CC BY 2.0, via Wikimedia Commons'
imageCreditUrl: 'https://commons.wikimedia.org/wiki/File:Airbus_A320-232_-_HS-TXH_-_Thai_Smile_Airways.jpg'
tags: []
---

A cold and dark A320 has a long row of switches between you and a running engine. Most of them follow one rule: work through the overhead panel and turn off every white light. This guide takes the FlyByWire A32NX from dark cockpit to both engines stable, in the order a crew would do it.

Allow fifteen minutes the first time. A realistic IRS alignment takes about eight minutes of that.

## 1. Get electrical power

Batteries first, then ground power, then the APU. Ground power keeps priority until you switch it off. Once the APU shows AVAIL, turn external power off and the APU takes over. It also supplies bleed air for the engine start.

:::checklist Power-Up
Gear | DOWN
Parking Brake | SET
Battery 1+2 | AUTO | Check both overhead battery indicators read above 25.5 V first
External Power | ON
APU | START | Press MASTER SW, wait a few seconds, then START
APU Bleed | ON | Only once the APU shows AVAIL
External Power | OFF | Once the APU shows AVAIL. It must be off before pushback
:::

## 2. Align the IRS

Turn all three ADIRS knobs to NAV now. Alignment runs in the background while you do everything else. In the EFB you can set it to instant, but a realistic alignment is a good habit if you ever fly on a network.

:::checklist Overhead Flow
ADIRS | NAV | All three. Alignment takes several minutes depending on latitude
Fuel Pumps | ON
Oxygen Crew Supply | ON
Probe Window Heat | AUTO
Emergency Exit Lights | ARM
Seatbelt Sign | ON
:::

When you're done, the overhead should have no white lights left. White usually means a switch is off when it should be on. External power is the exception: it shows a white ON while it's connected.

## 3. Program the MCDU

Enter the route, performance data and takeoff speeds. INIT REQUEST on the MCDU's INIT A page imports your SimBrief route and saves typing, but you add the runway, SID and STAR yourself. Then enter V1, VR and V2 on the PERF TAKEOFF page, and they appear on the speed tape.

:::checklist Glareshield
Altimeters | SET QNH
Flight Directors | ON
FCU Altitude | SET | Your initial cleared altitude
Transponder | STBY
:::

## 4. Before start

Close the doors and turn on the beacon. The beacon tells ground crew the engines are about to run, so turn it on just before pushback or start.

:::checklist Before Start
Doors | CLOSED
Beacon | ON
Thrust Levers | IDLE
Parking Brake | VERIFY SET | Release it for pushback, then set it again
APU Bleed | VERIFY ON
:::

## 5. Start the engines

Engine 1 goes first, as current Airbus procedure calls for. Some airlines start engine 2 first. The start is automatic once you select IGN/START and switch a master on.

:::checklist Engine Start
ENG Mode | IGN/START
Engine Master 1 | ON
Engine 1 Parameters | MONITOR | N1, N2, EGT and fuel flow settle at idle. Wait for AVAIL on the ECAM
Engine Master 2 | ON
Engine 2 Parameters | MONITOR
ENG Mode | NORM
:::

With both engines stable, turn the APU bleed off, then the APU. You're ready for the after start flow. The full [A320 checklist](/aircraft/a320) picks up from here through to shutdown.
