const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://cyxagdpckmnlcbhjuzjy.supabase.co',
  'sb_secret_K242GSq7SyK5ZfNgXY6hyg_qJ4RaioT'
);

async function setup() {
  const { data, error } = await supabase.storage.createBucket('user-uploads', {
    public: true,
    fileSizeLimit: 15000000,
  });
  if (error && error.message !== 'The resource already exists') {
    console.error('Error creating bucket:', error);
  } else {
    console.log('user-uploads bucket ready.');
  }
}
setup();
