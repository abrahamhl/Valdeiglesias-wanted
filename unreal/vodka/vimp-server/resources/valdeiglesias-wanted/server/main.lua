-- Valdeiglesias Wanted — Servidor VI:MP (GTA VI sobre VODKA)
-- Modos rapidos para 2-8 amigos: /rey, /relampago, /duelo, /pena, /pase, /top, /matricula

local profiles = {}
local activeMode = nil -- { kind, endsAt, zone, center, scores, inside, playersStarted }

local function sayAll(msg)
    TriggerClientEvent('chat:addMessage', -1, {
        color = { 255, 210, 63 },
        args = { '[VALDEIGLESIAS]', tostring(msg):sub(1, 140) },
    })
end

local function sayOne(src, msg)
    TriggerClientEvent('chat:addMessage', src, {
        color = { 255, 210, 63 },
        args = { '[VALDEIGLESIAS]', tostring(msg):sub(1, 140) },
    })
end

local function playerKey(src)
    local lic = GetPlayerIdentifierByType(src, 'license')
    if lic and lic ~= '' then return 'vw_p_' .. lic end
    return 'vw_n_' .. (GetPlayerName(src) or tostring(src))
end

local function loadProfile(src)
    if profiles[src] then return profiles[src] end
    local raw = GetResourceKvpString(playerKey(src))
    local p = nil
    if raw and raw ~= '' then
        local ok, dec = pcall(json.decode, raw)
        if ok and type(dec) == 'table' then p = dec end
    end
    p = p or { xp = 0, elo = 1000, fichas = 0, streak = 0, wins = 0, pena = 'JAKI' }
    if not VWConfig.Penas[p.pena] then p.pena = 'JAKI' end
    profiles[src] = p
    return p
end

local function saveProfile(src)
    local p = profiles[src]
    if not p then return end
    SetResourceKvp(playerKey(src), json.encode(p))
end

local function grantReward(src, xpBase, fichasBase, eloDelta, won)
    local p = loadProfile(src)
    local pena = VWConfig.Penas[p.pena] or VWConfig.Penas.JAKI
    local streakMult = 1.0 + math.min(p.streak, 5) * 0.10
    local xpGain = math.floor(xpBase * pena.bonus * streakMult)
    local fichasGain = math.floor(fichasBase * pena.bonus * streakMult)
    p.xp = p.xp + xpGain
    p.fichas = p.fichas + fichasGain
    p.elo = math.max(800, p.elo + eloDelta)
    p.streak = p.streak + 1
    if won then p.wins = p.wins + 1 end
    saveProfile(src)
    local lvl = VWConfig.LevelFromXp(p.xp)
    sayOne(src, string.format('+%d XP | +%d fichas | %d Elo (%s) | Pase Nv.%d', xpGain, fichasGain, p.elo, VWConfig.RankFromElo(p.elo), lvl))
end

local function stopMode(reason)
    if not activeMode then return end
    if activeMode.zone and activeMode.zone > 0 then
        DeleteColshape(activeMode.zone)
    end
    local bestId, bestScore = nil, -1
    for pid, sc in pairs(activeMode.scores) do
        if DoesPlayerExist(pid) and sc > bestScore then
            bestId, bestScore = pid, sc
        end
    end
    if bestId then
        sayAll(string.format('Fin %s (%s). Gana %s con %d pts!', activeMode.label, reason, GetPlayerName(bestId) or bestId, bestScore))
        for _, sid in ipairs(GetPlayers()) do
            local id = tonumber(sid)
            if id then
                local won = (id == bestId)
                grantReward(id, won and 320 or 180, won and 50 or 25, won and 35 or 12, won)
            end
        end
    else
        sayAll(string.format('Modo %s cerrado (%s).', activeMode.label, reason))
    end
    TriggerClientEvent('vw:modeStop', -1)
    activeMode = nil
end

local function startMode(src, kind)
    if activeMode then
        sayOne(src, 'Ya hay un modo activo (' .. activeMode.label .. '). Usa /parar para cerrarlo.')
        return
    end
    local ped = GetPlayerPed(src)
    local pos = GetEntityCoords(ped)
    local now = GetGameTimer()
    local durationMs = kind == 'duelo' and 90000 or 120000
    local label = kind == 'rey' and 'Rey de la Plaza' or (kind == 'relampago' and 'Relampago Urbano' or 'Duelo Express')

    local offset = kind == 'relampago' and vector3(160.0, 120.0, 0.0) or vector3(35.0, 20.0, 0.0)
    local center = pos + offset
    local radius = kind == 'rey' and 18.0 or 14.0
    local zone = CreateColshapeSphere(center.x, center.y, center.z, radius)

    activeMode = {
        kind = kind,
        label = label,
        endsAt = now + durationMs,
        zone = zone,
        center = center,
        radius = radius,
        scores = {},
        inside = {},
        playersStarted = GetNumPlayerIndices(),
    }

    for _, sid in ipairs(GetPlayers()) do
        local id = tonumber(sid)
        if id then
            activeMode.scores[id] = 0
            if kind == 'duelo' then
                GiveWeaponToPed(GetPlayerPed(id), 'WEAPONSPEC_PISTOL', 120)
            end
        end
    end

    sayAll(string.format('%s iniciado (%ds)! Ve al punto marcado en el GPS.', label, math.floor(durationMs / 1000)))
    TriggerClientEvent('vw:modeStart', -1, {
        kind = kind,
        label = label,
        x = center.x,
        y = center.y,
        z = center.z,
        radius = radius,
        durationMs = durationMs,
        serverTime = GetVimpServerTime and GetVimpServerTime() or 0,
    })
end

AddEventHandler('onColshapeEnter', function(entity, shape)
    if not activeMode or shape ~= activeMode.zone or not IsPedAPlayer(entity) then return end
    local id = tonumber(entity)
    if not id then return end
    activeMode.inside[id] = true
    if activeMode.kind == 'relampago' then
        activeMode.scores[id] = (activeMode.scores[id] or 0) + 1
        sayAll(string.format('%s tomo la baliza #%d! Siguiente baliza en marcha.', GetPlayerName(id) or id, activeMode.scores[id]))
        -- Rotate checkpoint
        DeleteColshape(activeMode.zone)
        local angle = (activeMode.scores[id] * 1.7) % 6.28
        local nextCenter = activeMode.center + vector3(math.cos(angle) * 140.0, math.sin(angle) * 140.0, 0.0)
        activeMode.center = nextCenter
        activeMode.zone = CreateColshapeSphere(nextCenter.x, nextCenter.y, nextCenter.z, activeMode.radius)
        TriggerClientEvent('vw:modeWaypoint', -1, nextCenter.x, nextCenter.y, nextCenter.z)
        if activeMode.scores[id] >= 6 then
            stopMode('6 balizas completadas')
        end
    end
end)

AddEventHandler('onColshapeExit', function(entity, shape)
    if not activeMode or shape ~= activeMode.zone or not IsPedAPlayer(entity) then return end
    local id = tonumber(entity)
    if id then activeMode.inside[id] = nil end
end)

AddEventHandler('playerDied', function(playerId, killerId, _weaponHash)
    if not activeMode or activeMode.kind ~= 'duelo' then return end
    if killerId and killerId > 0 and killerId ~= playerId then
        activeMode.scores[killerId] = (activeMode.scores[killerId] or 0) + 1
        sayAll(string.format('Duelo: %s suma baja (%d pts)', GetPlayerName(killerId) or killerId, activeMode.scores[killerId]))
    end
end)

AddEventHandler('playerJoining', function()
    local src = source
    local p = loadProfile(src)
    local lvl = VWConfig.LevelFromXp(p.xp)
    SetPlayerDisplayName(src, string.format('[%s] %s', p.pena, (GetPlayerName(src) or 'Jugador'):sub(1, 24)))
    sayOne(src, string.format('Bienvenido a Valdeiglesias Wanted! Pase ISMAJAKI Nv.%d | %s (%d Elo). Comandos: /rey /relampago /duelo /pena /pase /matricula', lvl, VWConfig.RankFromElo(p.elo), p.elo))
end)

AddEventHandler('playerDropped', function()
    local src = source
    saveProfile(src)
    profiles[src] = nil
    -- Continuidad si un amigo se va: quien sigue jugando conserva su racha y bono
    if activeMode and GetNumPlayerIndices() == 1 then
        sayAll('Un amigo salio de la sala, pero conservas tu racha y bono ISMAJAKI si terminas el reto!')
    end
end)

CreateThread(function()
    while true do
        Wait(1000)
        if activeMode then
            if activeMode.kind == 'rey' then
                for id, isIn in pairs(activeMode.inside) do
                    if isIn and DoesPlayerExist(id) then
                        activeMode.scores[id] = (activeMode.scores[id] or 0) + 1
                    end
                end
            end
            if GetGameTimer() >= activeMode.endsAt then
                stopMode('tiempo agotado')
            end
        end
    end
end)

RegisterCommand('rey', function(src)
    if src == 0 then return end
    startMode(src, 'rey')
end, false)

RegisterCommand('relampago', function(src)
    if src == 0 then return end
    startMode(src, 'relampago')
end, false)

RegisterCommand('duelo', function(src)
    if src == 0 then return end
    startMode(src, 'duelo')
end, false)

RegisterCommand('parar', function(src)
    if src == 0 then return end
    stopMode('cerrado manualmente')
end, false)

RegisterCommand('pena', function(src, args)
    if src == 0 then return end
    local tag = string.upper(args[1] or '')
    if not VWConfig.Penas[tag] then
        sayOne(src, 'Penas disponibles: /pena JAKI | /pena SMV | /pena TORO | /pena CAST')
        return
    end
    local p = loadProfile(src)
    p.pena = tag
    saveProfile(src)
    SetPlayerDisplayName(src, string.format('[%s] %s', tag, (GetPlayerName(src) or 'Jugador'):sub(1, 24)))
    sayOne(src, 'Te uniste a [' .. tag .. '] ' .. VWConfig.Penas[tag].name)
end, false)

RegisterCommand('pase', function(src)
    if src == 0 then return end
    local p = loadProfile(src)
    local lvl, cur, need = VWConfig.LevelFromXp(p.xp)
    sayOne(src, string.format('Pase ISMAJAKI.COM Nv.%d/20 (%d/%d XP) | %s | Fichas: %d | Racha: x%d', lvl, cur, need, VWConfig.PassTiers[lvl], p.fichas, p.streak))
end, false)

RegisterCommand('top', function(src)
    if src == 0 then return end
    local list = {}
    for _, sid in ipairs(GetPlayers()) do
        local id = tonumber(sid)
        if id then
            local p = loadProfile(id)
            list[#list + 1] = { name = GetPlayerName(id) or sid, elo = p.elo, pena = p.pena }
        end
    end
    table.sort(list, function(a, b) return a.elo > b.elo end)
    for i = 1, math.min(5, #list) do
        sayOne(src, string.format('#%d [%s] %s — %d Elo (%s)', i, list[i].pena, list[i].name, list[i].elo, VWConfig.RankFromElo(list[i].elo)))
    end
end, false)

RegisterCommand('matricula', function(src, args)
    if src == 0 then return end
    local text = string.upper(args[1] or 'ISMAJAKI'):sub(1, 8)
    local veh = GetVehiclePedIsIn(GetPlayerPed(src), false)
    if veh and veh > 0 then
        SetVehicleNumberPlateText(veh, text)
        sayOne(src, 'Matricula cambiada a ' .. text)
    else
        sayOne(src, 'Sube a un coche primero para poner la matricula ' .. text)
    end
end, false)

RegisterCommand('limpia', function(src)
    if src == 0 then return end
    ClearPlayerWantedLevel(src)
    sayOne(src, 'Guardia Civil limpiada (0 estrellas).')
end, false)
