--!strict
-- Valdeiglesias Wanted — Edicion GTA VI (VODKA + VISE, Licencia MIT)
-- Mod de conversion de mundo abierto, misiones, voces reales de San Martin de Valdeiglesias,
-- Radio San Martin (9 pistas .opus), Pase de Batalla Temporada 1 ISMAJAKI.COM (20 niveles),
-- Penas/Clanes, rango Elo y contactos nativos en el movil de GTA VI.
--
-- Controles rapidos:
--   F6       : Abrir/cerrar ventana rapida Valdeiglesias Wanted + ISMAJAKI.COM
--   F7       : Radio San Martin (siguiente pista / Shift+F7 parar)
--   F8       : Iniciar siguiente encargo de Valdeiglesias
--   E        : Entregar / completar objetivo en la zona marcada
--   F9       : Cancelar encargo activo
--   Insert/F4: Menu VISE -> Extensions & Custom Menus -> Valdeiglesias Wanted

local WorldNav = require("world_nav")
local MissionFlow = require("mission_flow")
local NpcDirector = require("npc_director")
local MenuBridge = require("menu_bridge")
local VehicleHelpers = require("vehicle_helpers")
local WorldHelpers = require("world_helpers")
local PhoneComms = require("phone_comms")

local WALLET_PATHSET = 0x96F2DE61 -- PATHSET_PLAYER_CURRENCY
local GPS_SLOT = 3
local ENTER_RADIUS_M = 9.0
local EXIT_RADIUS_M = 14.0
local ABANDON_RADIUS_M = 950.0

type MissionDef = {
    id: string,
    title: string,
    giver: string,
    briefing: string,
    done_line: string,
    voice_start: string,
    voice_done: string,
    dist_m: number,
    payout: number,
    xp: number,
    elo: number,
    wanted: number,
    timeout_ms: number,
    ped_model: string,
    force_rain_night: boolean,
}

local MISSIONS: { MissionDef } = {
    {
        id = "churros_lola",
        title = "Los churros de La Lola",
        giver = "La Lola",
        briefing = "Ay hijo, traeme unos churritos calentitos que te doy un rasca y 350 pavos.",
        done_line = "Ay que rico eres, Dios te lo pague. Toma un rasca de los mios.",
        voice_start = "valdeiglesias_audio/voz/la_lola_churros.opus",
        voice_done = "valdeiglesias_audio/voz/la_lola_rasca.opus",
        dist_m = 140.0,
        payout = 350,
        xp = 180,
        elo = 28,
        wanted = 0,
        timeout_ms = 180000,
        ped_model = "a_f_o_genstreet_01",
        force_rain_night = false,
    },
    {
        id = "durum_buca",
        title = "El durum del Buca",
        giver = "El Buca",
        briefing = "Voiii! Tengo un hambre que me muero, traeme un durum del kebab y vuela.",
        done_line = "Voiii! Que pasa maquina, toma tu paga.",
        voice_start = "valdeiglesias_audio/voz/el_buca_durum.opus",
        voice_done = "valdeiglesias_audio/voz/el_buca_voiii.opus",
        dist_m = 185.0,
        payout = 420,
        xp = 210,
        elo = 34,
        wanted = 0,
        timeout_ms = 165000,
        ped_model = "a_m_y_skater_01",
        force_rain_night = false,
    },
    {
        id = "envio_oficina",
        title = "El envio de La Oficina",
        giver = "El Oficinista",
        briefing = "Recupera el envio y traemelo sin ruido... bueno, con el ruido justo.",
        done_line = "Buen trabajo. En este pueblo con dinero se compra todo: casas, coches y silencios.",
        voice_start = "valdeiglesias_audio/voz/oficinista_envio.opus",
        voice_done = "valdeiglesias_audio/voz/oficinista_bien.opus",
        dist_m = 260.0,
        payout = 850,
        xp = 320,
        elo = 52,
        wanted = 2,
        timeout_ms = 210000,
        ped_model = "a_m_m_business_01",
        force_rain_night = false,
    },
    {
        id = "exclusiva_daperez",
        title = "Exclusiva en directo (Daperez)",
        giver = "Daperez",
        briefing = "Necesito una exclusiva gorda para el directo: lia a la Guardia Civil y llega al punto.",
        done_line = "Lo habeis visto todos! Compartid, compartid!",
        voice_start = "valdeiglesias_audio/voz/daperez_exclusiva.opus",
        voice_done = "valdeiglesias_audio/voz/daperez_directo.opus",
        dist_m = 320.0,
        payout = 1100,
        xp = 380,
        elo = 65,
        wanted = 3,
        timeout_ms = 220000,
        ped_model = "a_m_y_hipster_01",
        force_rain_night = false,
    },
    {
        id = "barriles_ortiz",
        title = "Los barriles del Ortiz",
        giver = "El Barrilete",
        briefing = "Se ha acabado la cerveza en el Ortiz. Trae los barriles sin reventar el coche.",
        done_line = "Venga, una cana no se le niega a nadie. Salud!",
        voice_start = "valdeiglesias_audio/voz/barrilete_barriles.opus",
        voice_done = "valdeiglesias_audio/voz/barrilete_cana.opus",
        dist_m = 230.0,
        payout = 620,
        xp = 260,
        elo = 40,
        wanted = 0,
        timeout_ms = 190000,
        ped_model = "a_m_m_soucent_01",
        force_rain_night = false,
    },
    {
        id = "pelayos_castillo",
        title = "Ajuste con los de Pelayos",
        giver = "Fonsi y Papi",
        briefing = "Tu, los de Pelayos nos pintaron el Castillo. Papi esta to quedao, ve a darles lo suyo.",
        done_line = "Tu, que has salvao el pueblo! Papi esta to quedao.",
        voice_start = "valdeiglesias_audio/voz/fonsi_pelayos.opus",
        voice_done = "valdeiglesias_audio/voz/fonsi_tel.opus",
        dist_m = 280.0,
        payout = 950,
        xp = 340,
        elo = 58,
        wanted = 2,
        timeout_ms = 210000,
        ped_model = "a_m_y_stlat_01",
        force_rain_night = false,
    },
    {
        id = "mochila_furti",
        title = "La mochila de Furti",
        giver = "Furti",
        briefing = "Me deje la mochila de caza en el pantano y la novia no me deja ir. Traemela.",
        done_line = "Brrrum brrrum, la motillo va que vuela. Gracias maquina.",
        voice_start = "valdeiglesias_audio/voz/furti_mochila.opus",
        voice_done = "valdeiglesias_audio/voz/furti_moto.opus",
        dist_m = 210.0,
        payout = 540,
        xp = 240,
        elo = 36,
        wanted = 0,
        timeout_ms = 180000,
        ped_model = "a_m_y_vinewood_01",
        force_rain_night = false,
    },
    {
        id = "fieston_ismajaki",
        title = "Fieston VIP ISMAJAKI.COM",
        giver = "DJ Mahaki",
        briefing = "Arriba esas manos San Martin! Lleva el equipo VIP bajo la lluvia antes de que cierre la sala.",
        done_line = "Esta noche no se va nadie a casa! Bonus ISMAJAKI.COM desbloqueado.",
        voice_start = "valdeiglesias_audio/voz/dj_mahaki_arriba.opus",
        voice_done = "valdeiglesias_audio/voz/dj_mahaki_noche.opus",
        dist_m = 340.0,
        payout = 1500,
        xp = 520,
        elo = 80,
        wanted = 1,
        timeout_ms = 240000,
        ped_model = "a_m_y_clubcust_01",
        force_rain_night = true,
    },
}

local RADIO_TRACKS = {
    { name = "Defiance (Verbena Rock)", file = "valdeiglesias_audio/music/defiance.opus" },
    { name = "Crossroads (M-501 Noche)", file = "valdeiglesias_audio/music/crossroads.opus" },
    { name = "Thugs (Banda de San Martin)", file = "valdeiglesias_audio/music/thugs.opus" },
    { name = "Syntheticity (ISMAJAKI Club)", file = "valdeiglesias_audio/music/syntheticity.opus" },
    { name = "Now or Never (Persecucion)", file = "valdeiglesias_audio/music/now_or_never.opus" },
    { name = "Retribution (Castillo)", file = "valdeiglesias_audio/music/retribution.opus" },
    { name = "Reign of Anarchy (Lillo's)", file = "valdeiglesias_audio/music/reign_of_anarchy.opus" },
    { name = "Honky-Tonk Villain (Plaza Real)", file = "valdeiglesias_audio/music/honky-tonk_villain.opus" },
    { name = "Daybreak (Pantano de San Juan)", file = "valdeiglesias_audio/music/daybreak.opus" },
}

local PENAS = {
    { tag = "JAKI", name = "Pena ISMAJAKI.COM VIP", bonus = 1.15 },
    { tag = "SMV", name = "Los de San Martin", bonus = 1.10 },
    { tag = "TORO", name = "Pena del Ruedo", bonus = 1.10 },
    { tag = "CAST", name = "Guardia del Castillo", bonus = 1.10 },
}

local PASS_TIERS = {
    "T1: Pegatina ISMAJAKI.COM",
    "T2: 500$ Fondo de Pena",
    "T3: Matricula SMV28680",
    "T4: Turbo Urbano +15%",
    "T5: Skin Street ISMAJAKI",
    "T6: 1.000$ Caja de La Oficina",
    "T7: Emisora VIP Sin Cortes",
    "T8: Matricula ISMAJAKI",
    "T9: Escolta de Pena",
    "T10: Skin Club ISMAJAKI.COM",
    "T11: 2.000$ Dividendos",
    "T12: Pack Clima GTA IV",
    "T13: Matricula BOSSJAKI",
    "T14: Bono Racha +25%",
    "T15: Letrero Mansion ISMAJAKI",
    "T16: 3.500$ Bote de Verbena",
    "T17: Nitro Instantaneo",
    "T18: Skin VIP ISMAJAKI.COM",
    "T19: 5.000$ Tesoro Coracera",
    "T20: LEYENDA ISMAJAKI.COM ORO",
}

local function rank_from_elo(elo: number): string
    if elo >= 2200 then
        return "Leyenda de San Martin"
    elseif elo >= 1800 then
        return "Diamante"
    elseif elo >= 1500 then
        return "Platino"
    elseif elo >= 1250 then
        return "Oro"
    elseif elo >= 1050 then
        return "Plata"
    end
    return "Bronce"
end

-- Persistent progression loaded from vise.storage
local function load_num(k: string, fallback: number): number
    local v = vise.storage.get(k)
    return if type(v) == "number" then v else fallback
end

local function load_bool(k: string, fallback: boolean): boolean
    local v = vise.storage.get(k)
    return if type(v) == "boolean" then v else fallback
end

local state = vise.hot.take() or {
    xp = load_num("xp", 0),
    elo = load_num("elo", 1000),
    runs = load_num("runs", 0),
    earned = load_num("earned", 0),
    streak = load_num("streak", 0),
    pena_idx = math.clamp(math.floor(load_num("pena_idx", 1)), 1, #PENAS),
    next_mission_idx = math.clamp(math.floor(load_num("next_mission_idx", 1)), 1, #MISSIONS),
    show_hud = load_bool("show_hud", true),
    show_window = false,
    radio_idx = 0,
    radio_playing = false,
    subtitle = "Valdeiglesias Wanted listo · F8 Encargo · F7 Radio · F6 Panel",
    subtitle_ttl = 9.0,
}

vise.hot.keep(function()
    return state
end)

local function save_progress()
    vise.storage.set("xp", state.xp)
    vise.storage.set("elo", state.elo)
    vise.storage.set("runs", state.runs)
    vise.storage.set("earned", state.earned)
    vise.storage.set("streak", state.streak)
    vise.storage.set("pena_idx", state.pena_idx)
    vise.storage.set("next_mission_idx", state.next_mission_idx)
    vise.storage.set("show_hud", state.show_hud)
end

local function pass_level(): (number, number, number)
    local lvl = math.clamp(math.floor(state.xp / 250) + 1, 1, #PASS_TIERS)
    local cur = state.xp % 250
    return lvl, cur, 250
end

local function set_subtitle(text: string, seconds: number?)
    state.subtitle = text
    state.subtitle_ttl = seconds or 6.5
end

local function play_audio_safe(rel_path: string)
    if type(vise.audio) == "table" and type(vise.audio.play) == "function" then
        pcall(vise.audio.play, rel_path)
    end
end

-- Safe native wrappers (tick thread only)
local objective_id: number = 0
local function set_objective(text: string)
    if not (vise.native.available() and vise.native.resolve("VISE::_SHOW_OBJECTIVE") ~= nil) then
        return
    end
    local buf = buffer.create(#text + 1)
    buffer.writestring(buf, 0, text)
    local ok, id = pcall(vise.native.call, "VISE::_SHOW_OBJECTIVE", "buf,i32->u32", buf, 0)
    if ok and type(id) == "number" and id > 0 then
        objective_id = id
    end
end

local function clear_objective()
    if objective_id == 0 then
        return
    end
    local id = objective_id
    objective_id = 0
    if vise.native.available() and vise.native.resolve("VISE::_CLEAR_OBJECTIVE") ~= nil then
        pcall(vise.native.call, "VISE::_CLEAR_OBJECTIVE", "u32->b", id)
    end
end

local function award_cash(amount: number): number?
    if not (vise.native.available() and vise.native.resolve("VISE::_ADD_CASH") ~= nil) then
        return nil
    end
    local ok, balance = pcall(vise.native.call, "VISE::_ADD_CASH", "u32,i64->i64", WALLET_PATHSET, math.floor(amount))
    if ok and type(balance) == "number" and balance >= 0 then
        return balance
    end
    return nil
end

local function set_wanted(stars: number)
    if not vise.native.available() then
        return
    end
    local ok_p, ped = pcall(vise.native.call, "PLAYER::PLAYER_PED_ID", "->h")
    if ok_p and vise.native.handle_valid(ped) then
        pcall(vise.native.call, "PLAYER::SET_PLAYER_WANTED_LEVEL", "h,i32->", ped, math.clamp(stars, 0, 5))
    end
end

local function apply_plate(text: string): boolean
    if not (vise.native.available() and vise.native.resolve("VISE::_SET_VEHICLE_PLATE_TEXT") ~= nil) then
        return false
    end
    local veh = VehicleHelpers.current_vehicle()
    if veh == nil then
        return false
    end
    local clean = string.sub(text, 1, 8)
    local buf = buffer.create(#clean + 1)
    buffer.writestring(buf, 0, clean)
    local ok, res = pcall(vise.native.call, "VISE::_SET_VEHICLE_PLATE_TEXT", "h,buf->b", veh, buf)
    return ok and res == true
end

local function player_heading_rad(): number
    if not vise.native.available() then
        return 0.0
    end
    local ok_p, ped = pcall(vise.native.call, "PLAYER::PLAYER_PED_ID", "->h")
    if not ok_p or not vise.native.handle_valid(ped) then
        return 0.0
    end
    local ok_h, hdg = pcall(vise.native.call, "ENTITY::GET_ENTITY_HEADING", "h->f32", ped)
    return if ok_h and type(hdg) == "number" then hdg else 0.0
end

-- Pending actions queued from UI / menu callbacks (executed safely inside vise.on_tick)
local pending_start_mission: number? = nil
local pending_abort = false
local pending_plate: string? = nil
local pending_repair = false
local pending_boost = false
local pending_preset: string? = nil
local pending_clear_wanted = false
local pending_radio_next = false
local pending_radio_stop = false
local pending_call_demo = false

local blips = WorldNav.BlipTracker.new()
local cast = NpcDirector.Director.new({ default_cleanup_mode = "delete" })

local hud_dist_m: number? = nil
local hud_time_s: number? = nil
local active_mission: MissionDef? = nil

local flow = MissionFlow.new("valdeiglesias_wanted", {
    on_complete = function(summary: any)
        local m = active_mission
        active_mission = nil
        hud_dist_m = nil
        hud_time_s = nil
        if m ~= nil then
            local pena = PENAS[state.pena_idx] or PENAS[1]
            local streak_mult = 1.0 + math.min(state.streak, 5) * 0.10
            local final_cash = math.floor(m.payout * pena.bonus * streak_mult)
            local final_xp = math.floor(m.xp * streak_mult)
            award_cash(final_cash)
            state.runs += 1
            state.streak += 1
            state.earned += final_cash
            state.xp += final_xp
            state.elo += m.elo
            state.next_mission_idx = (state.next_mission_idx % #MISSIONS) + 1
            save_progress()
            play_audio_safe(m.voice_done)
            local lvl = pass_level()
            set_subtitle(
                string.format("%s: %s (+$%d | +%d XP | Pase Nv.%d)", m.giver, m.done_line, final_cash, final_xp, lvl),
                8.0
            )
            vise.log(string.format("valdeiglesias: completada '%s' (+$%d, +%d XP)", m.title, final_cash, final_xp))
        else
            local _ = summary
        end
    end,
    on_fail = function(reason: string)
        active_mission = nil
        hud_dist_m = nil
        hud_time_s = nil
        state.streak = 0
        save_progress()
        set_subtitle("Encargo fallido: " .. reason .. " (F8 para reintentar)", 6.0)
    end,
    on_abort = function(reason: string)
        active_mission = nil
        hud_dist_m = nil
        hud_time_s = nil
        set_subtitle("Encargo cancelado (" .. reason .. ")", 4.0)
    end,
})

flow:state("dispatch", {
    on_enter = function(ctx)
        ctx:track_cleanup(function()
            clear_objective()
            blips:cleanup()
            cast:cleanup("delete")
        end)

        local m = active_mission or MISSIONS[state.next_mission_idx]
        active_mission = m

        local ok_pos, px, py, pz = WorldNav.player_coords()
        if not ok_pos then
            ctx:fail("No se pudo leer la posicion del jugador")
            return
        end

        if m.force_rain_night then
            WorldHelpers.set_clock(23, 15, 0)
            WorldHelpers.set_weather("RAIN")
        end
        if m.wanted > 0 then
            set_wanted(m.wanted)
        end

        local heading = player_heading_rad()
        local angle_off = ((state.runs % 3) - 1) * 0.45
        local dx, dy, approx_z = WorldNav.offset_from_heading(px, py, pz, heading + angle_off, m.dist_m, 0.0, 0.0)
        local dz = WorldNav.resolve_ground_z(dx, dy, approx_z, pz)

        ctx.data.zone = WorldNav.ZoneWatch.new(dx, dy, dz, ENTER_RADIUS_M, EXIT_RADIUS_M, {
            use_2d = true,
            max_dz = 12.0,
        })

        blips:add_coord_blip(dx, dy, dz, {
            color = WorldNav.COLORS.YELLOW,
            scale = 1.15,
            gps_slot = GPS_SLOT,
            gps_color = WorldNav.COLORS.OBJECTIVE,
        })

        cast:spawn_async({
            model = m.ped_model,
            x = dx,
            y = dy,
            z = dz,
            heading = WorldNav.heading_between(dx, dy, px, py),
            snap_ground = true,
            block_non_temp_events = false,
            behavior = "wander",
            wander_radius = 4.0,
            tag = m.id,
        }, function(_ped, _err) end)

        ctx:guard_player_death(true, "Te han tumbado en el pueblo", 1000)
        ctx:guard_abandon(dx, dy, dz, ABANDON_RADIUS_M, {
            reason = "Te alejaste demasiado del punto",
            use_2d = true,
            grace_ms = 2500,
        })

        play_audio_safe(m.voice_start)
        set_subtitle(string.format("%s: %s", m.giver, m.briefing), 8.5)
        ctx:transition("travel")
    end,
})

flow:state("travel", {
    on_enter = function(ctx)
        local m = active_mission or MISSIONS[1]
        ctx:timeout(m.timeout_ms, "Se acabo el tiempo del encargo")
        set_objective(string.format("%s — Ve al punto amarillo (%s)", m.title, m.giver))
    end,
    on_tick = function(ctx, _dt_ms)
        local ok_pos, px, py, pz = WorldNav.player_coords()
        if not ok_pos then
            return
        end
        local zone = ctx.data.zone :: WorldNav.ZoneWatchObject
        hud_dist_m = zone:distance(px, py, pz)
        local rem = ctx:remaining_ms()
        hud_time_s = if rem ~= nil then math.ceil(rem / 1000.0) else nil

        local zs = zone:update(px, py, pz)
        if zs == "entered" or zs == "inside" then
            ctx:transition("handoff")
        end
    end,
})

flow:state("handoff", {
    on_enter = function(ctx)
        local m = active_mission or MISSIONS[1]
        ctx:timeout(60000, "Te fuiste sin terminar el encargo")
        set_objective("Pulsa E para completar: " .. m.title)
    end,
    on_tick = function(ctx, _dt_ms)
        local ok_pos, px, py, pz = WorldNav.player_coords()
        if not ok_pos then
            return
        end
        local zone = ctx.data.zone :: WorldNav.ZoneWatchObject
        hud_dist_m = zone:distance(px, py, pz)
        local rem = ctx:remaining_ms()
        hud_time_s = if rem ~= nil then math.ceil(rem / 1000.0) else nil

        if zone:update(px, py, pz) == "exited" then
            ctx:transition("travel")
            return
        end

        if vise.input.just_pressed("E") or vise.input.pad_just_pressed("X") then
            ctx:complete({ ok = true })
        end
    end,
})

-- Native GTA VI Phone Contacts (San Martin de Valdeiglesias)
local oficinista = PhoneComms.contact({
    id = "vw_oficinista",
    name = "El Oficinista",
    subtitle = "La Oficina · San Martin",
    color = { 255, 210, 63 },
    on_call = function(contact)
        play_audio_safe("valdeiglesias_audio/voz/oficinista_envio.opus")
        contact:start_call({
            lines = {
                { text = "Bienvenido a La Oficina. Tengo curro urgente en el pueblo.", delay_ms = 500 },
                { text = "Pulsa F8 cuando quieras aceptar el siguiente encargo.", delay_ms = 2400 },
            },
        })
    end,
    on_reply = function(reply_id, contact, _thread)
        if reply_id == "accept" then
            pending_start_mission = state.next_mission_idx
            contact:send_text("Hecho. Te mando el punto al GPS.", { delay_ms = 500 })
        elseif reply_id == "rain" then
            pending_preset = "gta4_rain"
            contact:send_text("Noche cerrada con lluvia en San Martin. Conduce con ojo.", { delay_ms = 500 })
        end
    end,
})

local dj_mahaki = PhoneComms.contact({
    id = "vw_djmahaki",
    name = "DJ Mahaki",
    subtitle = "ISMAJAKI.COM · Fiestas",
    color = { 236, 72, 153 },
    on_call = function(contact)
        play_audio_safe("valdeiglesias_audio/voz/dj_mahaki_arriba.opus")
        contact:start_call({
            lines = {
                { text = "Arriba esas manos San Martin! Pon Radio San Martin con F7.", delay_ms = 400 },
            },
        })
    end,
    on_reply = function(reply_id, contact, _thread)
        if reply_id == "vip" then
            pending_start_mission = 8
            contact:send_text("Fieston VIP ISMAJAKI.COM activado. Doble XP!", { delay_ms = 500 })
        elseif reply_id == "plate" then
            pending_plate = "ISMAJAKI"
            contact:send_text("Matricula ISMAJAKI puesta en tu coche.", { delay_ms = 400 })
        end
    end,
})

PhoneComms.mount_messages_app({ id = "vw_messages_app", label = "Valdeiglesias" })

if oficinista ~= nil then
    vise.timer.after(3500, function()
        oficinista:notify("Encargo nuevo en San Martin")
        oficinista:send_text("Bienvenido a Valdeiglesias Wanted (Edicion VODKA RTX). ¿Te metes ya al lio?", {
            replies = {
                { id = "accept", label = "Aceptar encargo (GPS)", response = "Marcado en el mapa." },
                { id = "rain", label = "Poner noche de lluvia", response = "Lluvia activada." },
            },
        })
    end)
end

-- VISE Menu Integration (Insert / F4 -> Extensions & Custom Menus -> Valdeiglesias Wanted)
local bridge = MenuBridge.new()
local page = bridge:add_menu(
    "valdeiglesias_wanted",
    "Valdeiglesias Wanted · ISMAJAKI.COM",
    "Misiones del pueblo, Radio San Martin, Pase de Batalla 20 niveles, Penas y matricula ISMAJAKI."
)

page:add_action("next_mission", "Iniciar siguiente encargo (F8)", "Lanza el siguiente encargo con voces reales.", function()
    pending_start_mission = state.next_mission_idx
end)
page:add_action("vip_mission", "Fieston VIP ISMAJAKI.COM (x2 XP)", "Mision nocturna con lluvia y bono VIP.", function()
    pending_start_mission = 8
end)
page:add_action("abort_mission", "Cancelar encargo activo (F9)", "Limpia blips, GPS y NPCs.", function()
    pending_abort = true
end)
page:add_action("plate_ismajaki", "Matricula coche: ISMAJAKI", "Pone ISMAJAKI en la matricula del coche actual.", function()
    pending_plate = "ISMAJAKI"
end)
page:add_action("plate_smv", "Matricula coche: SMV28680", "Pone el codigo postal de San Martin en la matricula.", function()
    pending_plate = "SMV28680"
end)
page:add_action("repair_car", "Taller Rapido (Reparar + Limpiar)", "Deja el coche nuevo al instante.", function()
    pending_repair = true
end)
page:add_action("turbo_car", "Chute Nitro (+22 m/s)", "Empujon de turbo urbano.", function()
    pending_boost = true
end)
page:add_action("radio_next", "Radio San Martin: Siguiente pista (F7)", "Musica real del juego en .opus.", function()
    pending_radio_next = true
end)
page:add_action("cycle_pena", "Cambiar Pena / Clan", "Alterna entre [JAKI], [SMV], [TORO] y [CAST].", function()
    state.pena_idx = (state.pena_idx % #PENAS) + 1
    save_progress()
    local p = PENAS[state.pena_idx]
    set_subtitle("Pena activa: [" .. p.tag .. "] " .. p.name, 5.0)
end)
page:add_action("preset_gta4", "Ambiente: Noche de lluvia (GTA IV)", "23:15 con lluvia y reflejos RTX.", function()
    pending_preset = "gta4_rain"
end)
page:add_action("preset_sunset", "Ambiente: Atardecer en la Sierra", "18:45 luz dorada.", function()
    pending_preset = "sunset"
end)
page:add_action("preset_noon", "Ambiente: Mediodia Plaza Real", "13:00 cielo despejado.", function()
    pending_preset = "noon"
end)
page:add_action("clear_wanted", "Quitar Guardia Civil (0 estrellas)", "Limpia la busqueda policial.", function()
    pending_clear_wanted = true
end)
page:add_action("call_village", "Llamada entrante del pueblo", "DJ Mahaki te llama al movil con voz real.", function()
    pending_call_demo = true
end)
page:add_toggle("toggle_hud", "Mostrar HUD Valdeiglesias / ISMAJAKI", "Muestra barra de Pase, Pena y encargo.", state.show_hud, function(on: boolean)
    state.show_hud = on
    save_progress()
end)

bridge:sync(true)

local key_radio_stop = MenuBridge.bind_key("F7", { shift = true })
local sync_accum = 0.0

vise.on_unload(function(reason: string)
    if reason == "shutdown" or reason == "reload" then
        return
    end
    clear_objective()
    blips:cleanup()
    cast:cleanup("delete")
end)

vise.on_tick(function(dt: number)
    WorldNav.tick()
    cast:tick(dt)
    bridge:poll()

    local safe_dt = if dt > 0.0 and dt < 0.25 then dt else (1.0 / 60.0)
    sync_accum += safe_dt
    if bridge:is_dirty() and sync_accum >= 0.25 then
        sync_accum = 0.0
        bridge:sync(false)
    end

    if state.subtitle_ttl > 0.0 then
        state.subtitle_ttl = math.max(0.0, state.subtitle_ttl - safe_dt)
    end

    if vise.input.just_pressed("F6") then
        state.show_window = not state.show_window
    elseif key_radio_stop() then
        pending_radio_stop = true
    elseif vise.input.just_pressed("F7") then
        pending_radio_next = true
    elseif vise.input.just_pressed("F8") and not flow:is_running() then
        pending_start_mission = state.next_mission_idx
    elseif vise.input.just_pressed("F9") and flow:is_running() then
        pending_abort = true
    end

    if pending_radio_stop then
        pending_radio_stop = false
        state.radio_playing = false
        set_subtitle("Radio San Martin silenciada (F7 para reanudar)", 3.5)
    end

    if pending_radio_next then
        pending_radio_next = false
        state.radio_idx = (state.radio_idx % #RADIO_TRACKS) + 1
        state.radio_playing = true
        local tr = RADIO_TRACKS[state.radio_idx]
        play_audio_safe(tr.file)
        set_subtitle("Radio San Martin: " .. tr.name, 5.0)
    end

    if pending_call_demo then
        pending_call_demo = false
        if dj_mahaki ~= nil then
            play_audio_safe("valdeiglesias_audio/voz/dj_mahaki_arriba.opus")
            dj_mahaki:call_incoming({
                timeout_ms = 14000,
                lines = {
                    { text = "Arriba esas manos San Martin! ISMAJAKI.COM manda esta noche.", delay_ms = 400 },
                },
                missed_text = "Me has colgado maquina! Pasate por el Lillo's.",
            })
        end
    end

    if pending_abort then
        pending_abort = false
        if flow:is_running() then
            flow:abort("cancelado por el jugador")
        end
    end

    if pending_start_mission ~= nil then
        local idx = math.clamp(pending_start_mission, 1, #MISSIONS)
        pending_start_mission = nil
        if flow:is_running() then
            flow:abort("nuevo encargo")
        end
        active_mission = MISSIONS[idx]
        flow:start("dispatch")
    end

    if vise.native.available() then
        if pending_plate ~= nil then
            local p = pending_plate
            pending_plate = nil
            if apply_plate(p) then
                set_subtitle("Matricula actualizada a: " .. p, 4.0)
            else
                set_subtitle("Sube a un coche para poner la matricula " .. p, 4.0)
            end
        end

        if pending_repair then
            pending_repair = false
            local veh = VehicleHelpers.current_vehicle()
            if veh ~= nil then
                VehicleHelpers.repair(veh, true, true)
                set_subtitle("Taller San Martin: coche reparado y limpio.", 3.5)
            else
                set_subtitle("Sube a un coche para pasar por el taller.", 3.5)
            end
        end

        if pending_boost then
            pending_boost = false
            local veh = VehicleHelpers.current_vehicle()
            if veh ~= nil then
                VehicleHelpers.apply_boost(veh, 22.0)
                set_subtitle("Nitro ISMAJAKI activado!", 2.5)
            end
        end

        if pending_clear_wanted then
            pending_clear_wanted = false
            set_wanted(0)
            set_subtitle("Guardia Civil despistada (0 estrellas).", 3.5)
        end

        if pending_preset ~= nil then
            local pr = pending_preset
            pending_preset = nil
            if pr == "gta4_rain" then
                WorldHelpers.set_clock(23, 15, 0)
                WorldHelpers.set_weather("RAIN")
                set_subtitle("Ambiente: Noche de lluvia (GTA IV / RTX)", 4.0)
            elseif pr == "sunset" then
                WorldHelpers.set_clock(18, 45, 0)
                WorldHelpers.set_weather("CLEAR")
                set_subtitle("Ambiente: Atardecer dorado en la Sierra", 4.0)
            elseif pr == "noon" then
                WorldHelpers.set_clock(13, 0, 0)
                WorldHelpers.set_weather("EXTRASUNNY")
                set_subtitle("Ambiente: Mediodia en Plaza Real", 4.0)
            end
        end
    end

    flow:tick(dt)
end)

vise.ui.on_menu(function()
    if not state.show_window then
        return
    end
    vise.ui.push_color("title_bg", 0.14, 0.10, 0.04, 0.96)
    vise.ui.push_color("border", 1.0, 0.82, 0.25, 0.92)
    vise.ui.push_color("text", 0.97, 0.96, 0.92, 1.0)
    vise.ui.push_color("button", 0.22, 0.18, 0.08, 0.94)
    vise.ui.push_color("button_hover", 0.95, 0.72, 0.18, 0.98)

    vise.ui.window("VALDEIGLESIAS WANTED · ISMAJAKI.COM (F6)", function()
        local lvl, cur_xp, need_xp = pass_level()
        local pena = PENAS[state.pena_idx] or PENAS[1]
        vise.ui.text(string.format("Pena: [%s] %s  |  Rango: %s (%d Elo)", pena.tag, pena.name, rank_from_elo(state.elo), state.elo))
        vise.ui.text(string.format("Pase ISMAJAKI Nv.%d/20 (%d/%d XP)  |  Racha: x%d", lvl, cur_xp, need_xp, state.streak))
        vise.ui.text("Recompensa actual: " .. PASS_TIERS[lvl])
        vise.ui.separator()

        if vise.ui.button("Siguiente Encargo (F8)") then
            pending_start_mission = state.next_mission_idx
        end
        vise.ui.same_line()
        if vise.ui.button("Fieston VIP ISMAJAKI") then
            pending_start_mission = 8
        end
        vise.ui.same_line()
        if vise.ui.button("Cancelar (F9)") then
            pending_abort = true
        end

        if vise.ui.button("Matricula ISMAJAKI") then
            pending_plate = "ISMAJAKI"
        end
        vise.ui.same_line()
        if vise.ui.button("Reparar Coche") then
            pending_repair = true
        end
        vise.ui.same_line()
        if vise.ui.button("Nitro +22") then
            pending_boost = true
        end

        if vise.ui.button("Noche Lluvia (GTA IV)") then
            pending_preset = "gta4_rain"
        end
        vise.ui.same_line()
        if vise.ui.button("Atardecer Sierra") then
            pending_preset = "sunset"
        end
        vise.ui.same_line()
        if vise.ui.button("Radio San Martin (F7)") then
            pending_radio_next = true
        end

        if vise.ui.button("Cambiar Pena") then
            state.pena_idx = (state.pena_idx % #PENAS) + 1
            save_progress()
        end
        vise.ui.same_line()
        if vise.ui.button("Quitar Policia") then
            pending_clear_wanted = true
        end
        vise.ui.same_line()
        if vise.ui.button("Llamada DJ Mahaki") then
            pending_call_demo = true
        end

        vise.ui.separator()
        state.show_hud = vise.ui.checkbox("Mostrar HUD en pantalla", state.show_hud)
    end, {
        x = 44,
        y = 140,
        w = 460,
        h = 265,
        bg = { 0.06, 0.06, 0.08, 0.93 },
    })

    vise.ui.pop_color(5)
end)

vise.ui.on_hud(function()
    if not state.show_hud then
        return
    end
    local x, y, w, h = 24, 24, 410, 96
    local running = flow:is_running()
    local ar, ag, ab = if running then 1.0 else 0.96, if running then 0.82 else 0.68, if running then 0.25 else 0.20

    vise.ui.draw_rect(x, y, w, h, 0.06, 0.06, 0.09, 0.86, 10.0)
    vise.ui.draw_rect(x, y, 5, h, ar, ag, ab, 0.98, 2.0)
    vise.ui.draw_image("valdeiglesias_ui/ismajaki_badge.png", x + w - 42, y + 8, 32, 32, 1, 1, 1, 1)

    local pena = PENAS[state.pena_idx] or PENAS[1]
    local lvl, cur_xp, need_xp = pass_level()
    vise.ui.draw_text(
        x + 14,
        y + 8,
        string.format("VALDEIGLESIAS WANTED  [%s]  |  ISMAJAKI Nv.%d", pena.tag, lvl),
        ar,
        ag,
        ab,
        1.0
    )

    -- XP progress bar
    local bx, by, bw, bh = x + 14, y + 29, w - 66, 6
    vise.ui.draw_rect(bx, by, bw, bh, 0.16, 0.17, 0.22, 0.95, 3.0)
    local fill = math.max(4, math.floor(bw * (cur_xp / need_xp)))
    vise.ui.draw_rect(bx, by, fill, bh, 1.0, 0.82, 0.25, 0.98, 3.0)

    if running and active_mission ~= nil then
        local d_str = if hud_dist_m ~= nil then string.format("%.0fm", hud_dist_m) else "--"
        local t_str = if hud_time_s ~= nil then string.format("%ds", hud_time_s) else "--"
        vise.ui.draw_text(x + 14, y + 42, active_mission.title .. " (" .. active_mission.giver .. ")", 0.96, 0.97, 1.0, 1.0)
        vise.ui.draw_text(
            x + 14,
            y + 62,
            string.format("Dist %s  |  Tiempo %s  |  E Entregar  |  F9 Cancelar", d_str, t_str),
            0.78,
            0.84,
            0.94,
            0.96
        )
    else
        local radio_label = if state.radio_playing and state.radio_idx > 0
            then RADIO_TRACKS[state.radio_idx].name
            else "Radio apagada (F7)"
        vise.ui.draw_text(
            x + 14,
            y + 42,
            string.format("%s (%d Elo)  |  Encargos: %d  |  +$%d", rank_from_elo(state.elo), state.elo, state.runs, state.earned),
            0.94,
            0.96,
            1.0,
            1.0
        )
        vise.ui.draw_text(
            x + 14,
            y + 62,
            string.format("F8 Encargo  |  F6 Panel  |  %s", radio_label),
            0.72,
            0.78,
            0.88,
            0.95
        )
    end

    if state.subtitle_ttl > 0.0 and #state.subtitle > 0 then
        local sx, sy, sw, sh = 24, y + h + 8, 620, 32
        vise.ui.draw_rect(sx, sy, sw, sh, 0.04, 0.04, 0.06, 0.86, 6.0)
        vise.ui.draw_rect(sx, sy, 3, sh, 1.0, 0.82, 0.25, 0.95, 1.0)
        vise.ui.draw_text(sx + 12, sy + 8, state.subtitle, 1.0, 0.98, 0.90, 1.0)
    end
end)

vise.log("Valdeiglesias Wanted (Edicion VODKA/VISE) cargado: F6 Panel | F7 Radio | F8 Encargo | E Entregar | F9 Cancelar")
