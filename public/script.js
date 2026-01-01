let jobId = null;
let eventSource = null;

document.getElementById('backupBtn').addEventListener('click', startBackup);

async function startBackup() {
  const sourceUrl = document.getElementById('sourceUrl').value.trim();
  const destinationUrl = document.getElementById('destinationUrl').value.trim();

  if (!sourceUrl || !destinationUrl) {
    alert('Please provide both source and destination MongoDB URLs');
    return;
  }

  try {
    const response = await fetch('/api/backup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sourceUrl, destinationUrl })
    });

    if (!response.ok) {
      throw new Error('Failed to start backup');
    }

    const data = await response.json();
    jobId = data.jobId;
    
    showProgressSection();
    startProgressStream();
    
    document.getElementById('backupBtn').disabled = true;
    
  } catch (error) {
    alert('Error starting backup: ' + error.message);
  }
}

function showProgressSection() {
  document.getElementById('progressSection').classList.remove('hidden');
  document.getElementById('errorSection').classList.add('hidden');
}

function startProgressStream() {
  if (eventSource) {
    eventSource.close();
  }

  eventSource = new EventSource(`/api/progress/${jobId}`);

  eventSource.onmessage = function(event) {
    const data = JSON.parse(event.data);
    updateProgress(data);
  };

  eventSource.onerror = function() {
    eventSource.close();
    document.getElementById('backupBtn').disabled = false;
  };
}

function updateProgress(data) {
  const progressBarFill = document.getElementById('progressBarFill');
  const progressText = document.getElementById('progressText');
  const statusValue = document.getElementById('statusValue');
  const currentCollectionValue = document.getElementById('currentCollectionValue');
  const documentsCopiedValue = document.getElementById('documentsCopiedValue');
  const totalDocumentsValue = document.getElementById('totalDocumentsValue');
  const collectionsProcessedValue = document.getElementById('collectionsProcessedValue');
  const totalCollectionsValue = document.getElementById('totalCollectionsValue');
  const errorSection = document.getElementById('errorSection');
  const errorValue = document.getElementById('errorValue');
  const collectionsList = document.getElementById('collectionsList');

  progressBarFill.style.width = data.progress + '%';
  progressBarFill.textContent = data.progress + '%';
  progressText.textContent = data.progress + '%';

  statusValue.textContent = data.status.charAt(0).toUpperCase() + data.status.slice(1);
  currentCollectionValue.textContent = data.currentCollection || '-';
  documentsCopiedValue.textContent = data.documentsCopied.toLocaleString();
  totalDocumentsValue.textContent = data.totalDocuments.toLocaleString();
  collectionsProcessedValue.textContent = data.collectionsProcessed.length;
  totalCollectionsValue.textContent = data.totalCollections;

  if (data.error) {
    errorSection.classList.remove('hidden');
    errorValue.textContent = data.error;
    statusValue.style.color = '#c33';
  } else {
    errorSection.classList.add('hidden');
    if (data.status === 'completed') {
      statusValue.style.color = '#4CAF50';
    }
  }

  collectionsList.innerHTML = '';
  data.collectionsProcessed.forEach(collection => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="collection-name">${collection.name}</span>
      <span class="doc-count">${collection.documentCount.toLocaleString()} documents</span>
    `;
    collectionsList.appendChild(li);
  });

  if (data.status === 'completed' || data.status === 'error') {
    if (eventSource) {
      eventSource.close();
    }
    document.getElementById('backupBtn').disabled = false;
  }
}
