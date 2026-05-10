document.addEventListener('DOMContentLoaded', () => {
    // 0. Disclaimer Modal
    const disclaimerModal = document.getElementById('disclaimer-modal');
    const btnAcceptDisclaimer = document.getElementById('btn-accept-disclaimer');
    if (disclaimerModal && btnAcceptDisclaimer) {
        btnAcceptDisclaimer.addEventListener('click', () => {
            disclaimerModal.style.display = 'none';
        });
    }

    // 1. Initialize Map
    // Centered roughly on Northern Territory, Australia
    const map = L.map('main-map').setView([-19.4914, 132.5510], 6);

    // Switch to Google Maps Hybrid View for Dashboard
    L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=en', {
        attribution: '&copy; Google Maps',
        maxZoom: 20
    }).addTo(map);

    // Update Stats dynamically
    let mappedKm = 1245;
    let discoveredKm = 342;
    let imagesProcessed = 8930;
    const statMapped = document.getElementById('stat-mapped');
    const statDiscovered = document.getElementById('stat-discovered');
    const statImages = document.getElementById('stat-images');

    setInterval(() => {
        if(statImages) {
            imagesProcessed += Math.floor(Math.random() * 3);
            statImages.textContent = imagesProcessed.toLocaleString();
        }
        if(statDiscovered && Math.random() > 0.8) {
            discoveredKm += Math.floor(Math.random() * 2);
            statDiscovered.textContent = discoveredKm.toLocaleString() + " km";
            
            // Also increase mapped slightly
            if(statMapped) {
                mappedKm += 1;
                statMapped.textContent = mappedKm.toLocaleString() + " km";
            }
        }
    }, 2000);

    // Pre-existing 4WD Tracks with Names
    const existingTracksData = [
        { name: "Litchfield Circuit", coords: [[-13.0645, 130.9859], [-13.1, 131.05], [-13.2, 131.1], [-13.3, 131.08]] },
        { name: "MacDonnell Ranges Pass", coords: [[-23.6980, 133.8807], [-23.8, 133.7], [-23.85, 133.4], [-23.9, 133.2], [-24.0, 133.0]] },
        { name: "Katherine Gorge Access", coords: [[-14.464, 132.261], [-14.316, 132.424], [-14.150, 132.610]] },
        { name: "Jim Jim Falls Track", coords: [[-12.4, 132.9], [-12.5, 132.95], [-12.6, 132.98], [-12.75, 132.9]] },
        { name: "Uluru Dirt Perimeter", coords: [[-25.344, 131.036], [-25.4, 130.9], [-25.45, 130.8], [-25.5, 130.75]] },
        { name: "Savannah Way Section", coords: [[-16.0, 136.0], [-16.2, 136.5], [-16.3, 137.0], [-16.5, 137.5]] }
    ];

    const discoveryList = document.getElementById('discovery-list');
    if (discoveryList) {
        discoveryList.innerHTML = ''; // clear existing html
        
        existingTracksData.forEach(track => {
            // 1. Draw outer thick white border to ensure visibility on all backgrounds
            L.polyline(track.coords, {
                color: '#ffffff',
                weight: 8,
                opacity: 0.7,
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);

            // 2. Draw inner neon magenta line (Standard GIS high-visibility color)
            L.polyline(track.coords, {
                color: '#ff00ff', // Neon Magenta
                weight: 4,
                opacity: 1.0,
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);

            const li = document.createElement('li');
            li.innerHTML = `
                <div class="indicator" style="background: #ff00ff; box-shadow: 0 0 8px rgba(255, 0, 255, 0.8); border: 1px solid #fff;"></div>
                <div class="track-info">
                    <span class="track-name">${track.name}</span>
                    <span class="track-meta">Status: Mapped • Verified</span>
                </div>
                <div class="track-actions">
                    <button class="btn-icon view-route" title="View on Map">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                </div>
            `;
            discoveryList.appendChild(li);
            
            // Add zoom logic to button
            li.querySelector('.view-route').addEventListener('click', () => {
                const polyline = L.polyline(track.coords);
                map.flyToBounds(polyline.getBounds(), { padding: [50, 50], duration: 1.0 });
            });
        });
    }

    // Export simplified array for other components (like Integration map) to use
    const existingTracks = existingTracksData.map(t => t.coords);

    // 2. Navigation Logic
    const navItems = document.querySelectorAll('.nav-links li');
    const viewSections = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            const targetView = item.getAttribute('data-view');
            viewSections.forEach(view => {
                if (view.id === 'view-' + targetView) {
                    view.classList.add('active');
                } else {
                    view.classList.remove('active');
                }
            });
        });
    });

    // 3. Scan Simulation Logic
    const btnScan = document.getElementById('btn-scan');
    const scanOverlay = document.getElementById('scan-overlay');
    const btnCancelScan = document.getElementById('btn-cancel-scan');
    const progressBar = document.getElementById('scan-progress');
    const scanStatus = document.getElementById('scan-status');

    let scanInterval;

    btnScan.addEventListener('click', () => {
        scanOverlay.classList.remove('hidden');
        simulateScan();
    });

    btnCancelScan.addEventListener('click', () => {
        scanOverlay.classList.add('hidden');
        clearInterval(scanInterval);
        resetScan();
    });

    function resetScan() {
        progressBar.style.width = '0%';
        scanStatus.textContent = 'Initiating neural network models...';
    }

    function simulateScan() {
        resetScan();
        let progress = 0;
        const statuses = [
            "Fetching Google Earth Tiles (NT Sector 7G)...",
            "Applying edge detection algorithms...",
            "Running CNN for track pattern recognition...",
            "Filtering known routes (OSM, Hema Maps)...",
            "Calculating track confidence levels...",
            "Finalizing new route geometries..."
        ];

        scanInterval = setInterval(() => {
            progress += Math.random() * 5 + 2;
            if (progress >= 100) {
                progress = 100;
                clearInterval(scanInterval);
                scanStatus.textContent = "Scan Complete! 1 New Track Found.";
                setTimeout(() => {
                    scanOverlay.classList.add('hidden');
                    addNewDiscoveredTrack();
                }, 1500);
            } else {
                const statusIndex = Math.floor((progress / 100) * statuses.length);
                scanStatus.textContent = statuses[Math.min(statusIndex, statuses.length - 1)];
            }
            progressBar.style.width = `${progress}%`;
        }, 300);
    }

    function addNewDiscoveredTrack() {
        // Add visual polyline to map (Green for new)
        const newTrackCoords = [
            [-13.50, 131.50], // Pine Creek inland area
            [-13.60, 131.65],
            [-13.75, 131.80]
        ];

        const bgPoly = L.polyline(newTrackCoords, { color: '#ffffff', weight: 8, opacity: 0.7, lineCap: 'round', lineJoin: 'round' });
        const fgPoly = L.polyline(newTrackCoords, { color: '#ff00ff', weight: 4, opacity: 1.0, className: 'pulsing-line', lineCap: 'round', lineJoin: 'round' });
        const newPolyline = L.featureGroup([bgPoly, fgPoly]).addTo(map);

        // Pan map to new track
        map.flyToBounds(bgPoly.getBounds(), { padding: [50, 50], duration: 1.5 });

        // Add to overlay list
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="indicator new"></div>
            <div class="track-info">
                <span class="track-name">Pine Creek Hidden Trail</span>
                <span class="track-meta">Confidence: 98% • 45km</span>
            </div>
            <button class="btn-icon add-route" title="Integrate Route">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
        `;
        
        // Add animation to the new item
        li.style.opacity = '0';
        li.style.transform = 'translateY(-10px)';
        discoveryList.prepend(li);
        
        // Trigger reflow
        void li.offsetWidth;
        
        li.style.transition = 'all 0.5s ease';
        li.style.opacity = '1';
        li.style.transform = 'translateY(0)';

        // Setup add route button logic
        const addBtn = li.querySelector('.add-route');
        addBtn.addEventListener('click', function() {
            this.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            li.querySelector('.indicator').classList.remove('new');
            if (fgPoly.getElement()) fgPoly.getElement().classList.remove('pulsing-line');
        });

        const verifyBtn = li.querySelector('.btn-verify');
        if (verifyBtn) {
            verifyBtn.addEventListener('click', () => {
                const feedbackModal = document.getElementById('feedback-modal');
                if (feedbackModal) {
                    feedbackModal.classList.remove('hidden');
                    // Initialize map if needed (logic is at the bottom)
                    if (window.initFeedbackMap) window.initFeedbackMap();
                }
            });
        }
    }

    // Add interactivity to existing "Integrate Route" buttons
    document.querySelectorAll('.add-route').forEach(btn => {
        btn.addEventListener('click', function() {
            this.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            const li = this.closest('li');
            const indicator = li.querySelector('.indicator');
            if(indicator) indicator.classList.remove('new');
        });
    });

    // 4. Path Extraction Logic (Map-based)
    let extractionMap;
    let markerA = null;
    let markerB = null;
    let extractedPathLayer = null;
    
    const extractionInstructions = document.getElementById('extraction-instructions');
    const extractionSettings = document.getElementById('extraction-settings');
    const extractionContent = document.getElementById('extraction-content');
    const btnRunExtraction = document.getElementById('btn-run-extraction');
    const btnResetExtraction = document.getElementById('btn-reset-extraction');

    // Initialize extraction map when view is opened
    document.querySelector('[data-view="discovery"]').addEventListener('click', () => {
        if (!extractionMap) {
            setTimeout(() => {
                extractionMap = L.map('extraction-map-container').setView([-13.2, 131.5], 8); // Centered near Kakadu/Litchfield
                L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=en', {
                    attribution: '&copy; Google Maps',
                    maxZoom: 20
                }).addTo(extractionMap);

                extractionMap.on('click', (e) => {
                    if (!markerA) {
                        markerA = L.marker(e.latlng).addTo(extractionMap).bindPopup("Start Point (A)").openPopup();
                        if(extractionInstructions) extractionInstructions.textContent = "Point A set. Click on the map to set Point B.";
                    } else if (!markerB) {
                        markerB = L.marker(e.latlng).addTo(extractionMap).bindPopup("End Point (B)").openPopup();
                        if(extractionInstructions) extractionInstructions.textContent = "Both points set. Configure routing preferences below.";
                        if(extractionSettings) extractionSettings.classList.remove('hidden');
                    }
                });
            }, 200);
        }
    });

    if (btnResetExtraction) {
        btnResetExtraction.addEventListener('click', () => {
            if (markerA) extractionMap.removeLayer(markerA);
            if (markerB) extractionMap.removeLayer(markerB);
            if (extractedPathLayer) extractionMap.removeLayer(extractedPathLayer);
            markerA = null;
            markerB = null;
            extractedPathLayer = null;
            if(extractionInstructions) extractionInstructions.textContent = "Waiting for Point A...";
            if(extractionSettings) extractionSettings.classList.add('hidden');
            if(extractionContent) extractionContent.classList.add('hidden');
        });
    }

    if (btnRunExtraction) {
        btnRunExtraction.addEventListener('click', () => {
            if (!markerA || !markerB) return;

            btnRunExtraction.textContent = "Processing CNN Models...";
            btnRunExtraction.disabled = true;

            setTimeout(() => {
                btnRunExtraction.textContent = "Run AI Extraction";
                btnRunExtraction.disabled = false;
                if(extractionContent) extractionContent.classList.remove('hidden');

                if (extractedPathLayer) extractionMap.removeLayer(extractedPathLayer);

                // Simulate realistic obstacle avoidance by generating intermediate points
                const latA = markerA.getLatLng().lat;
                const lngA = markerA.getLatLng().lng;
                const latB = markerB.getLatLng().lat;
                const lngB = markerB.getLatLng().lng;

                const avoidRiver = document.getElementById('pref-river').checked;
                const avoidMountain = document.getElementById('pref-mountain').checked;
                
                const points = [markerA.getLatLng()];
                const numSegments = 10;
                
                let totalDist = Math.sqrt(Math.pow(latB-latA, 2) + Math.pow(lngB-lngA, 2));

                // Vector from A to B
                let dLat = latB - latA;
                let dLng = lngB - lngA;
                
                // Normal vector (perpendicular)
                let nLat = -dLng;
                let nLng = dLat;
                let nLen = Math.sqrt(nLat*nLat + nLng*nLng);
                if (nLen > 0) {
                    nLat /= nLen;
                    nLng /= nLen;
                }

                // If avoiding river (like a big lake in the middle), we create a large U-shape detour
                let detourMultiplier = avoidRiver ? totalDist * 0.4 : 0;

                for (let i = 1; i < numSegments; i++) {
                    let fraction = i / numSegments;
                    
                    // Base straight line point
                    let baseLat = latA + dLat * fraction;
                    let baseLng = lngA + dLng * fraction;

                    // Detour arc: sine wave peaking at the midpoint
                    let arcOffset = Math.sin(fraction * Math.PI) * detourMultiplier;
                    
                    baseLat += nLat * arcOffset;
                    baseLng += nLng * arcOffset;

                    // Add random noise for rugged terrain feel
                    let noise = (Math.random() - 0.5) * totalDist * 0.15; 
                    if (avoidMountain) noise *= 2.0; // More jagged deviation
                    
                    points.push([baseLat + nLat * noise, baseLng + nLng * noise]);
                }
                points.push(markerB.getLatLng());

                // Draw the dynamic path with double-layer high visibility
                const pathBg = L.polyline(points, { color: '#ffffff', weight: 8, opacity: 0.7, lineCap: 'round', lineJoin: 'round' });
                const pathFg = L.polyline(points, { color: '#ff00ff', weight: 4, opacity: 1.0, className: 'pulsing-line', lineCap: 'round', lineJoin: 'round' });
                extractedPathLayer = L.featureGroup([pathBg, pathFg]).addTo(extractionMap);

                extractionMap.fitBounds(pathBg.getBounds(), { padding: [50, 50] });

                document.getElementById('extraction-confidence').textContent = (Math.floor(Math.random() * 15) + 80) + "%";
                document.getElementById('extraction-length').textContent = (totalDist * 111 * (avoidRiver ? 1.4 : 1.1)).toFixed(1) + " km";

            }, 1500);
        });
    }

    // Save to Database Functionality
    const btnSaveDatabase = document.getElementById('btn-save-database');
    if (btnSaveDatabase) {
        btnSaveDatabase.addEventListener('click', () => {
            if (!extractedPathLayer) return;
            
            btnSaveDatabase.textContent = "Saving...";
            
            setTimeout(() => {
                btnSaveDatabase.textContent = "Save to Database";
                const coords = extractedPathLayer.getLayers()[0].getLatLngs();
                
                // Add to Dashboard map
                const bgPoly = L.polyline(coords, { color: '#ffffff', weight: 8, opacity: 0.7, lineCap: 'round', lineJoin: 'round' });
                const fgPoly = L.polyline(coords, { color: '#ff00ff', weight: 4, opacity: 1.0, className: 'pulsing-line', lineCap: 'round', lineJoin: 'round' });
                const newPolyline = L.featureGroup([bgPoly, fgPoly]).addTo(map);

                // Switch back to dashboard view
                document.querySelector('[data-view="dashboard"]').click();
                
                // Pan dashboard map to the new track
                map.flyToBounds(bgPoly.getBounds(), { padding: [50, 50], duration: 1.5 });
                
                // Add to Recent AI Discoveries list
                const li = document.createElement('li');
                li.innerHTML = `
                    <div class="indicator new"></div>
                    <div class="track-info">
                        <span class="track-name">User Defined Route</span>
                        <span class="track-meta">Confidence: High • Custom Extraction</span>
                    </div>
                    <button class="btn-icon add-route" title="Integrate Route">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                    <button class="btn-icon btn-verify" title="Verify Route">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    </button>
                `;
                discoveryList.prepend(li);
                
                // Setup add route button logic
                const addBtn = li.querySelector('.add-route');
                if (addBtn) {
                    addBtn.addEventListener('click', function() {
                        this.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
                        li.querySelector('.indicator').classList.remove('new');
                        if (fgPoly.getElement()) fgPoly.getElement().classList.remove('pulsing-line');
                    });
                }

                // Reset extraction view for next time
                btnResetExtraction.click();
                
            }, 800);
        });
    }

    // 5. Map Integration Logic
    let integrationMap;
    const viewIntegration = document.getElementById('view-integration');
    
    // Initialize integration map only when the view is visible
    document.querySelector('[data-view="integration"]').addEventListener('click', () => {
        if (!integrationMap) {
            setTimeout(() => {
                integrationMap = L.map('integration-map-container').setView([-19.4914, 132.5510], 6);
                
                // Base AI Layer
                const aiLayerGroup = L.layerGroup().addTo(integrationMap);
                existingTracks.forEach(coords => {
                    L.polyline(coords, { color: '#10b981', weight: 4 }).addTo(aiLayerGroup);
                });

                // Dummy Hema Layer
                const hemaLayerGroup = L.layerGroup();
                L.polyline([[-23.5, 133.5], [-24.5, 134.0], [-25.0, 133.0]], { color: '#f59e0b', weight: 3, dashArray: '4' }).addTo(hemaLayerGroup);

                // Satellite Base Layer (Google Maps)
                const satelliteLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=en', {
                    attribution: '&copy; Google Maps'
                });
                
                const defaultDark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(integrationMap);

                // Toggles
                document.getElementById('toggle-hema').addEventListener('change', (e) => {
                    if(e.target.checked) hemaLayerGroup.addTo(integrationMap);
                    else integrationMap.removeLayer(hemaLayerGroup);
                });

                document.getElementById('toggle-google').addEventListener('change', (e) => {
                    if(e.target.checked) {
                        integrationMap.removeLayer(defaultDark);
                        satelliteLayer.addTo(integrationMap);
                    } else {
                        integrationMap.removeLayer(satelliteLayer);
                        defaultDark.addTo(integrationMap);
                    }
                });
                
                document.getElementById('toggle-ai').addEventListener('change', (e) => {
                    if(e.target.checked) aiLayerGroup.addTo(integrationMap);
                    else integrationMap.removeLayer(aiLayerGroup);
                });

            }, 200);
        }
    });

    // 6. User Feedback / Verification Logic
    const feedbackModal = document.getElementById('feedback-modal');
    const btnCloseFeedback = document.getElementById('btn-close-feedback');
    const btnCancelCorrection = document.getElementById('btn-cancel-correction');
    const btnSaveCorrection = document.getElementById('btn-save-correction');
    let feedbackMap;

    window.initFeedbackMap = function() {
        if (!feedbackMap) {
            setTimeout(() => {
                feedbackMap = L.map('feedback-map').setView([-13.0645, 130.9859], 10);
                L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(feedbackMap);
                
                // Draw an editable path (simulated by draggable markers)
                const pathCoords = [[-13.0, 130.9], [-13.05, 130.95], [-13.1, 131.0]];
                const polyline = L.polyline(pathCoords, { color: '#10b981', weight: 4 }).addTo(feedbackMap);
                
                const markers = [];
                pathCoords.forEach((coord, idx) => {
                    const marker = L.marker(coord, { draggable: true }).addTo(feedbackMap);
                    markers.push(marker);
                    marker.on('drag', () => {
                        const newCoords = markers.map(m => m.getLatLng());
                        polyline.setLatLngs(newCoords);
                    });
                });
            }, 200);
        }
    };

    function closeFeedbackModal() {
        if(feedbackModal) feedbackModal.classList.add('hidden');
    }

    document.querySelectorAll('.btn-verify').forEach(btn => {
        btn.addEventListener('click', () => {
            if(feedbackModal) feedbackModal.classList.remove('hidden');
            window.initFeedbackMap();
        });
    });
    
    if(btnCloseFeedback) btnCloseFeedback.addEventListener('click', closeFeedbackModal);
    if(btnCancelCorrection) btnCancelCorrection.addEventListener('click', closeFeedbackModal);
    if(btnSaveCorrection) {
        btnSaveCorrection.addEventListener('click', () => {
            btnSaveCorrection.textContent = "Saved Successfully!";
            setTimeout(() => {
                btnSaveCorrection.textContent = "Save Corrections";
                closeFeedbackModal();
            }, 1000);
        });
    }
});
