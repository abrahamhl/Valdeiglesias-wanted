VWConfig = {}

VWConfig.Penas = {
    JAKI = { tag = 'JAKI', name = 'Pena ISMAJAKI.COM VIP', bonus = 1.15 },
    SMV  = { tag = 'SMV',  name = 'Los de San Martin',    bonus = 1.10 },
    TORO = { tag = 'TORO', name = 'Pena del Ruedo',       bonus = 1.10 },
    CAST = { tag = 'CAST', name = 'Guardia del Castillo', bonus = 1.10 },
}

VWConfig.PassTiers = {
    'T1: Pegatina ISMAJAKI.COM',
    'T2: 500$ Fondo de Pena',
    'T3: Matricula SMV28680',
    'T4: Bono Turbo +15%',
    'T5: Skin Street ISMAJAKI',
    'T6: 1.000$ Caja de La Oficina',
    'T7: Emisora VIP San Martin',
    'T8: Matricula ISMAJAKI',
    'T9: Escolta de Pena',
    'T10: Skin Club ISMAJAKI.COM',
    'T11: 2.000$ Dividendos',
    'T12: Ambiente Noche GTA IV',
    'T13: Matricula BOSSJAKI',
    'T14: Bono Racha +25%',
    'T15: Letrero Mansion ISMAJAKI',
    'T16: 3.500$ Bote de Verbena',
    'T17: Nitro Urbano',
    'T18: Skin VIP ISMAJAKI.COM',
    'T19: 5.000$ Tesoro Coracera',
    'T20: LEYENDA ISMAJAKI.COM ORO',
}

function VWConfig.RankFromElo(elo)
    if elo >= 2200 then return 'Leyenda de San Martin'
    elseif elo >= 1800 then return 'Diamante'
    elseif elo >= 1500 then return 'Platino'
    elseif elo >= 1250 then return 'Oro'
    elseif elo >= 1050 then return 'Plata'
    end
    return 'Bronce'
end

function VWConfig.LevelFromXp(xp)
    local lvl = math.floor(xp / 250) + 1
    if lvl > #VWConfig.PassTiers then lvl = #VWConfig.PassTiers end
    if lvl < 1 then lvl = 1 end
    return lvl, xp % 250, 250
end
