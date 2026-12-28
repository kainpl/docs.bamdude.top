// The site's navigation. Each top-level entry is a section listed at the top of the
// sidebar (starlight-sidebar-topics, see astro.config.mjs); `translations.uk` is the
// entry's Ukrainian label. A new page goes here once, in both languages' terms.
export default [
	{
		"label": "Home",
		"link": "/",
		"translations": {
			"uk": "Головна"
		}
	},
	{
		"label": "Why BamDude",
		"slug": "why",
		"translations": {
			"uk": "Чому BamDude"
		}
	},
	{
		"label": "Getting Started",
		"translations": {
			"uk": "Початок роботи"
		},
		"items": [
			{
				"slug": "getting-started"
			},
			{
				"label": "Installation",
				"slug": "getting-started/installation",
				"translations": {
					"uk": "Встановлення"
				}
			},
			{
				"label": "Docker",
				"slug": "getting-started/docker"
			},
			{
				"label": "Upgrading",
				"slug": "getting-started/upgrading",
				"translations": {
					"uk": "Оновлення"
				}
			},
			{
				"label": "First Printer Setup",
				"slug": "getting-started/first-printer",
				"translations": {
					"uk": "Перший принтер"
				}
			},
			{
				"label": "Reverse Proxy & HTTPS",
				"slug": "getting-started/reverse-proxy",
				"translations": {
					"uk": "Reverse-proxy і HTTPS"
				}
			},
			{
				"label": "Mobile & PWA",
				"slug": "getting-started/mobile",
				"translations": {
					"uk": "Мобільний і PWA"
				}
			},
			{
				"label": "Appearance",
				"slug": "getting-started/appearance",
				"translations": {
					"uk": "Оформлення"
				}
			}
		]
	},
	{
		"label": "Features",
		"translations": {
			"uk": "Функції"
		},
		"items": [
			{
				"slug": "features"
			},
			{
				"label": "Printers & Monitoring",
				"translations": {
					"uk": "Принтери та моніторинг"
				},
				"items": [
					{
						"label": "Real-time Monitoring",
						"slug": "features/monitoring",
						"translations": {
							"uk": "Моніторинг у реальному часі"
						}
					},
					{
						"label": "Status Monitor",
						"slug": "features/status-monitor",
						"translations": {
							"uk": "Монітор стану"
						}
					},
					{
						"label": "Printer Control",
						"slug": "features/printer-control",
						"translations": {
							"uk": "Керування принтером"
						}
					},
					{
						"label": "Archived Printers",
						"slug": "features/archived-printers",
						"translations": {
							"uk": "Архівовані принтери"
						}
					},
					{
						"label": "Firmware Updates",
						"slug": "features/firmware-updates",
						"translations": {
							"uk": "Оновлення прошивки"
						}
					},
					{
						"label": "Camera Streaming",
						"slug": "features/camera",
						"translations": {
							"uk": "Трансляція камери"
						}
					},
					{
						"label": "AMS & Humidity",
						"slug": "features/ams",
						"translations": {
							"uk": "AMS та вологість"
						}
					}
				]
			},
			{
				"label": "Print Queue",
				"translations": {
					"uk": "Черга друку"
				},
				"items": [
					{
						"label": "Per-Printer Queues",
						"slug": "features/print-queue",
						"translations": {
							"uk": "Черги друку"
						}
					},
					{
						"label": "Farm restart recovery",
						"slug": "features/farm-startup",
						"translations": {
							"uk": "Відновлення ферми після перезапуску"
						}
					},
					{
						"label": "Auto-Queue Routing",
						"slug": "features/auto-queue",
						"translations": {
							"uk": "Авто-черга"
						}
					},
					{
						"label": "Filament Routing",
						"slug": "features/filament-routing",
						"translations": {
							"uk": "Призначення філаменту"
						}
					},
					{
						"label": "Slice settings",
						"slug": "features/slicer-pipelines",
						"translations": {
							"uk": "Налаштування слайсингу"
						}
					},
					{
						"label": "Preheat & Heat Soak",
						"slug": "features/preheat",
						"translations": {
							"uk": "Прогрів і heat-soak"
						}
					},
					{
						"label": "Staggered Start",
						"slug": "features/staggered-start",
						"translations": {
							"uk": "Поетапний запуск"
						}
					},
					{
						"label": "Swap Mode",
						"slug": "features/swap-mode",
						"translations": {
							"uk": "Режим заміни пластин"
						}
					}
				]
			},
			{
				"label": "Print Archive",
				"translations": {
					"uk": "Архів друку"
				},
				"items": [
					{
						"label": "Print Archiving",
						"slug": "features/archiving",
						"translations": {
							"uk": "Архівування друку"
						}
					},
					{
						"label": "Archive Comparison",
						"slug": "features/comparison",
						"translations": {
							"uk": "Порівняння архівів"
						}
					},
					{
						"label": "Search & FTS",
						"slug": "features/search",
						"translations": {
							"uk": "Пошук і FTS"
						}
					},
					{
						"label": "File Manager",
						"slug": "features/file-manager",
						"translations": {
							"uk": "Файловий менеджер"
						}
					},
					{
						"label": "Library & Archive Trash",
						"slug": "features/library-trash",
						"translations": {
							"uk": "Корзини бібліотеки і архіву"
						}
					}
				]
			},
			{
				"label": "Library & Slicing",
				"translations": {
					"uk": "Бібліотека і слайсинг"
				},
				"items": [
					{
						"label": "Assemble Project",
						"slug": "features/assemble-project",
						"translations": {
							"uk": "Зібрати проєкт"
						}
					},
					{
						"label": "MakerWorld import",
						"slug": "features/makerworld",
						"translations": {
							"uk": "Імпорт з MakerWorld"
						}
					},
					{
						"label": "Manyfold library",
						"slug": "features/manyfold",
						"translations": {
							"uk": "Бібліотека Manyfold"
						}
					},
					{
						"label": "PrintArmy",
						"slug": "features/drukarmy",
						"translations": {
							"uk": "ДрукАрмія"
						}
					},
					{
						"label": "Slicer API",
						"slug": "features/slicer-api"
					},
					{
						"label": "Filament Families",
						"slug": "features/filament-families",
						"translations": {
							"uk": "Сім'ї філаментів"
						}
					},
					{
						"label": "Cloud Profiles",
						"slug": "features/cloud-profiles",
						"translations": {
							"uk": "Cloud-профілі"
						}
					},
					{
						"label": "Orca Cloud",
						"slug": "features/orca-cloud"
					},
					{
						"label": "Local Profiles",
						"slug": "features/local-profiles",
						"translations": {
							"uk": "Локальні профілі"
						}
					}
				]
			},
			{
				"label": "Automation",
				"translations": {
					"uk": "Автоматизація"
				},
				"items": [
					{
						"label": "Smart Plugs",
						"slug": "features/smart-plugs",
						"translations": {
							"uk": "Розумні розетки"
						}
					},
					{
						"label": "Environment Sensors",
						"slug": "features/sensors",
						"translations": {
							"uk": "Датчики середовища"
						}
					},
					{
						"label": "Virtual Printer",
						"slug": "features/virtual-printer",
						"translations": {
							"uk": "Віртуальний принтер"
						}
					},
					{
						"label": "Tailscale integration",
						"slug": "features/tailscale",
						"translations": {
							"uk": "Інтеграція з Tailscale"
						}
					},
					{
						"label": "Macros",
						"slug": "features/macros",
						"translations": {
							"uk": "Макроси"
						}
					},
					{
						"label": "G-code Injection",
						"slug": "features/gcode-injection",
						"translations": {
							"uk": "Інжекція G-code"
						}
					},
					{
						"label": "Notifications",
						"slug": "features/notifications",
						"translations": {
							"uk": "Сповіщення"
						}
					},
					{
						"label": "Obico AI Failure Detection",
						"slug": "features/obico",
						"translations": {
							"uk": "AI-детекція фейлів Obico"
						}
					},
					{
						"label": "OctoEverywhere AI Failure Detection",
						"slug": "features/octoeverywhere",
						"translations": {
							"uk": "Виявлення збоїв OctoEverywhere"
						}
					}
				]
			},
			{
				"label": "Library, Inventory & Orders",
				"translations": {
					"uk": "Бібліотека, інвентар і замовлення"
				},
				"items": [
					{
						"label": "Spool Inventory",
						"slug": "features/inventory",
						"translations": {
							"uk": "Інвентар котушок"
						}
					},
					{
						"label": "Spool Labels",
						"slug": "features/labels",
						"translations": {
							"uk": "Наліпки на котушки"
						}
					},
					{
						"label": "Orders, Products & Stock",
						"slug": "features/projects",
						"translations": {
							"uk": "Замовлення, вироби та залишок"
						}
					},
					{
						"label": "Filament Calibration",
						"slug": "features/filament-calibration",
						"translations": {
							"uk": "Калібровка філаменту"
						}
					},
					{
						"label": "K-Profiles",
						"slug": "features/kprofiles",
						"translations": {
							"uk": "K-профілі"
						}
					},
					{
						"label": "Stats & Energy",
						"slug": "features/stats",
						"translations": {
							"uk": "Статистика і енергія"
						}
					},
					{
						"label": "Energy Tracking",
						"slug": "features/energy",
						"translations": {
							"uk": "Відстеження енергії"
						}
					},
					{
						"label": "Failure Analysis",
						"slug": "features/failure-analysis",
						"translations": {
							"uk": "Аналіз фейлів"
						}
					},
					{
						"label": "Export (CSV / Excel)",
						"slug": "features/export",
						"translations": {
							"uk": "Експорт (CSV / Excel)"
						}
					}
				]
			},
			{
				"label": "Telegram Bot",
				"translations": {
					"uk": "Telegram-бот"
				},
				"items": [
					{
						"label": "Bot Setup",
						"slug": "features/telegram-bot",
						"translations": {
							"uk": "Налаштування бота"
						}
					},
					{
						"label": "Multi-Chat Auth",
						"slug": "features/telegram-auth",
						"translations": {
							"uk": "Мультичат-авторизація"
						}
					}
				]
			},
			{
				"label": "Maintenance",
				"translations": {
					"uk": "Обслуговування"
				},
				"items": [
					{
						"label": "Maintenance Tracker",
						"slug": "features/maintenance",
						"translations": {
							"uk": "Трекер обслуговування"
						}
					},
					{
						"slug": "features/downtime"
					},
					{
						"slug": "features/spare-parts"
					}
				]
			},
			{
				"label": "Integrations",
				"translations": {
					"uk": "Інтеграції"
				},
				"items": [
					{
						"label": "Spoolman",
						"slug": "features/spoolman"
					},
					{
						"label": "MQTT",
						"slug": "features/mqtt"
					},
					{
						"label": "WLED",
						"slug": "features/wled"
					},
					{
						"label": "Prometheus",
						"slug": "features/prometheus"
					}
				]
			},
			{
				"label": "Settings",
				"translations": {
					"uk": "Налаштування"
				},
				"items": [
					{
						"label": "Authentication",
						"slug": "features/authentication",
						"translations": {
							"uk": "Автентифікація"
						}
					},
					{
						"label": "API Keys",
						"slug": "features/api-keys",
						"translations": {
							"uk": "API-ключі"
						}
					},
					{
						"label": "External Links",
						"slug": "features/external-links",
						"translations": {
							"uk": "Зовнішні посилання"
						}
					},
					{
						"label": "System Info",
						"slug": "features/system-info",
						"translations": {
							"uk": "Системна інформація"
						}
					},
					{
						"label": "PostgreSQL",
						"slug": "features/postgresql"
					},
					{
						"label": "Backup & Restore",
						"slug": "features/backup",
						"translations": {
							"uk": "Резервне копіювання"
						}
					},
					{
						"label": "Bug Report",
						"slug": "features/bug-report",
						"translations": {
							"uk": "Звіт про баг із UI"
						}
					}
				]
			}
		]
	},
	{
		"label": "Scenarios",
		"translations": {
			"uk": "Сценарії"
		},
		"items": [
			{
				"slug": "scenarios"
			},
			{
				"label": "Three phases, one bed heating per phase",
				"slug": "scenarios/three-phases",
				"translations": {
					"uk": "Три фази — по одному нагріву столу на фазу"
				}
			},
			{
				"label": "An urgent print ahead of the queue",
				"slug": "scenarios/urgent-print",
				"translations": {
					"uk": "Терміновий друк поперед черги"
				}
			},
			{
				"label": "A hundred parts across five printer models",
				"slug": "scenarios/one-part-five-models",
				"translations": {
					"uk": "Сто деталей на п'ять моделей принтерів"
				}
			},
			{
				"label": "The customer asks when fifty will be ready",
				"slug": "scenarios/when-will-it-be-ready",
				"translations": {
					"uk": "Замовник питає, коли буде п'ятдесят"
				}
			},
			{
				"label": "Recording scrap",
				"slug": "scenarios/recording-defects",
				"translations": {
					"uk": "Облік браку"
				}
			},
			{
				"label": "Surplus on the shelf, reused by the next order",
				"slug": "scenarios/spare-parts-on-the-shelf",
				"translations": {
					"uk": "Надлишок на полиці, який бере наступне замовлення"
				}
			},
			{
				"label": "A night shift with nobody in the shop",
				"slug": "scenarios/unattended-night",
				"translations": {
					"uk": "Нічна зміна без людини в цеху"
				}
			},
			{
				"label": "Maintenance across fifty printers",
				"slug": "scenarios/maintenance-at-scale",
				"translations": {
					"uk": "Обслуговування п'ятдесяти принтерів"
				}
			},
			{
				"label": "Keeping the breaker and the power bill in check",
				"slug": "scenarios/power-budget",
				"translations": {
					"uk": "Тримати автомат і рахунок за світло під контролем"
				}
			},
			{
				"label": "A camera wall on the workshop TV",
				"slug": "scenarios/camera-wall-tv",
				"translations": {
					"uk": "Стіна камер на телевізорі в цеху"
				}
			}
		]
	},
	{
		"label": "Add-ons",
		"translations": {
			"uk": "Додатки"
		},
		"items": [
			{
				"slug": "addons"
			},
			{
				"label": "BamDude Bridge",
				"slug": "addons/bridge"
			},
			{
				"label": "OrcaBamDude",
				"slug": "addons/orca-bamdude"
			},
			{
				"label": "BamDude Mobile",
				"slug": "addons/mobile-app"
			},
			{
				"label": "Obico ML server",
				"slug": "addons/obico-ml",
				"translations": {
					"uk": "Сервер Obico ML"
				}
			},
			{
				"label": "AI assistants",
				"translations": {
					"uk": "AI-асистенти"
				},
				"items": [
					{
						"label": "AI overview",
						"slug": "addons/ai-assistants",
						"translations": {
							"uk": "Огляд AI-підключення"
						}
					},
					{
						"label": "Connect an assistant",
						"slug": "addons/ai-assistants/setup",
						"translations": {
							"uk": "Підключення асистента"
						}
					},
					{
						"label": "AI clients",
						"slug": "addons/ai-assistants/clients",
						"translations": {
							"uk": "AI-клієнти"
						}
					},
					{
						"label": "AI troubleshooting",
						"slug": "addons/ai-assistants/troubleshooting",
						"translations": {
							"uk": "Усунення проблем AI"
						}
					}
				]
			}
		]
	},
	{
		"label": "Reference",
		"translations": {
			"uk": "Довідка"
		},
		"items": [
			{
				"slug": "reference"
			},
			{
				"label": "Supported Printers",
				"slug": "reference/printers",
				"translations": {
					"uk": "Підтримувані принтери"
				}
			},
			{
				"label": "Settings reference",
				"slug": "reference/settings",
				"translations": {
					"uk": "Reference налаштувань"
				}
			},
			{
				"label": "API Reference",
				"slug": "reference/api",
				"translations": {
					"uk": "Довідка API"
				}
			},
			{
				"label": "Keyboard Shortcuts",
				"slug": "reference/shortcuts",
				"translations": {
					"uk": "Гарячі клавіші"
				}
			},
			{
				"label": "Troubleshooting",
				"slug": "reference/troubleshooting",
				"translations": {
					"uk": "Усунення неполадок"
				}
			}
		]
	},
	{
		"label": "Privacy",
		"slug": "privacy",
		"translations": {
			"uk": "Приватність"
		}
	}
];
